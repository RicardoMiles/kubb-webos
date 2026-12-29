'use strict';
const http=require('node:http'),os=require('node:os'),crypto=require('node:crypto');
const {chromium}=require('playwright-core');
const site='https://www.kubb.tv';
const valid=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s);
function readPage({mode,film,ep,q}){
 const path='/play/'+film;
 if(!['https://www.kubb.tv','https://kubb.tv'].includes(location.origin))return {error:'页面已跳转，请在电脑上检查。'};
 if(/just a moment|performing security verification|verify you are human|请稍候|安全验证/i.test(document.title+' '+document.body.innerText.slice(0,300)))return {error:'请在电脑浏览器查看网站验证，完成后再重试。'};
 const expected=mode==='home'?'/':mode==='search'?'/search/'+q:path;
 if(/您需要登录才能继续|请先登录后/.test(document.body.innerText))return {error:'酷播要求登录。请在助手打开的电脑窗口确认网站并登录，再重试。'};
 if(decodeURIComponent(location.pathname)!==expected){
  return {redirect:true,error:'酷播已跳回首页或其他页面。请检查电脑窗口是否需要登录，再重试。'};
 }
 if(mode==='open')return {ok:true};
 const rows=new Map();
 for(const a of document.querySelectorAll('a[href]')){
  if(!a.getClientRects().length)continue;
  const u=new URL(a.href,location.href),m=u.pathname.match(/^\/play\/([\w-]{1,64})\/?$/);
  if(u.origin!==location.origin||!m||mode!=='search'&&mode!=='home'&&film!==m[1])continue;
  const id=u.searchParams.get('id')||'';
  if(id&&!/^[\w-]{1,64}$/.test(id))continue;
  const title=(a.title||a.querySelector('img')?.alt||a.innerText.trim().split('\n')[0]||'').trim().slice(0,60);
  if(mode==='search'||mode==='home'){
   if(!title||/^\d+$/.test(title))continue;
   if(!rows.has(m[1]))rows.set(m[1],{film:m[1],ep:id,title});
  }else if(id)rows.set(id,{film,ep:id,title:title||'分集 '+(rows.size+1)});
 }
 if(mode!=='media')return {rows:[...rows.values()].slice(0,100)};
 if(location.pathname!==path||new URL(location.href).searchParams.get('id')!==ep)return {};
 // Only use the explicitly selected episode's public HTML5 player. Never forward browser credentials.
 const videos=[...document.querySelectorAll('video')].filter(v=>v.clientWidth>=280&&v.clientHeight>=150&&v.duration>=300&&v.readyState>=1);
 if(videos.length!==1)return {};
 const v=videos[0];
 if(v.mediaKeys||!/^https:\/\//i.test(v.currentSrc))return {};
 const url=new URL(v.currentSrc);
 if(url.username||url.password||url.search||url.hash||!/(^|\.)(iyf|kubb)\.tv$/.test(url.hostname)||!/[.](mp4|m3u8)$/i.test(url.pathname))return {};
 return {url:url.href};
}
async function query(page,args){
 const {mode,film,ep,q}=args;
 if(!['home','search','episodes','media','open'].includes(mode)|| mode!=='home'&&(mode==='search'?typeof q!=='string'||!q.trim()||q.length>80||/^\.+$/.test(q):!valid(film)||['open','media'].includes(mode)&&!valid(ep)))return {error:'查询参数不正确'};
 const path=mode==='home'?'/':mode==='search'?'/search/'+encodeURIComponent(q):'/play/'+film+(['open','media'].includes(mode)?'?id='+ep:'');
 await page.goto(site+path,{waitUntil:'domcontentloaded',timeout:16000});
 for(let i=0;i<20;i++){
  await page.waitForTimeout(500);
  if(i<2)continue;
  const result=await page.evaluate(readPage,args);
  if(result.redirect&&i<5)continue;
  if(result.ok)return result;
  if(result.error||result.url||result.rows?.length)return result;
 }
 return {error:mode==='media'?'未找到可直接播放的公开地址。可在电脑打开此集。':'没有读到可用条目，请检查电脑页面或改用官网。'};
}
function serve(host,code,page,port=17363){
 let busy=false;
 const server=http.createServer(async(req,res)=>{
  const origin=req.headers.origin||'null';
  const modeName={home:'酷播首页',ping:'连接测试',search:'在线搜索',episodes:'读取分集',media:'检查播放地址',open:'电脑打开播放页'};
  function reply(data){console.log(new Date().toLocaleTimeString(),data.error||'已回复电视');res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':origin});res.end(JSON.stringify(data));}
  if(req.headers.host!==host+':'+server.address().port)return res.writeHead(403).end();
  if(req.method==='GET'&&req.url==='/'){
   res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});
   return res.end('爱壹帆电脑助手 1.3.2 · 网络可达。请返回电视客户端完成配对。');
  }
  if(req.method!=='POST'||req.url!=='/tv'||!['null','file://','file://local.iyf.remote','webos://local.iyf.remote'].includes(origin)){console.log('不支持的请求来源或路径');return res.writeHead(403).end();}
  let body='';for await(const b of req){body+=b;if(body.length>2048)return res.writeHead(413).end();}
  let args;try{args=JSON.parse(body);}catch{return res.writeHead(400).end();}
  if(!args||args.code!==code)return reply({error:'配对码无效'});
  console.log(new Date().toLocaleTimeString(),modeName[args.mode]||'未知请求');
  if(args.mode==='ping'){
   if(page.url()==='about:blank')await page.evaluate(()=>{const el=document.getElementById('status');if(el)el.textContent='已收到电视连接测试。请在电视上点「酷播首页」或「在线搜索」。';}).catch(()=>{});
   return reply({ok:true,version:'1.3.2'});
  }
  if(busy)return reply({error:'电脑正在处理上一个请求，请稍后再试。'});
  busy=true;
  try{
   reply(await query(page,args));
  }catch{reply({error:'电脑浏览器加载失败，请检查网络和页面。'});}
  finally{busy=false;}
 });
 return server.listen(port,host);
}
async function main(){
 const hosts=Object.values(os.networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address));
 if(!hosts.length)throw Error('未找到家庭局域网地址');
 let host=hosts[0].address;
 if(hosts.length>1){
  hosts.forEach((h,i)=>console.log(i+1,h.address));
  const rl=require('node:readline/promises').createInterface({input:process.stdin,output:process.stdout});
  host=hosts[Number(await rl.question('选择和电视同一网络的序号 > '))-1]?.address;rl.close();
  if(!host)throw Error('未选择有效地址');
 }
 const code=String(crypto.randomInt(10000000,100000000));
 const browser=await chromium.launch({channel:'chrome',headless:false,args:[]});
 const page=await browser.newPage();
 await page.setContent('<meta charset="utf-8"><title>电视助手 1.3.2</title><body style="background:#10243a;color:white;font:24px sans-serif;padding:8%"><h2>爱壹帆 · 电脑助手 1.3.2</h2><p id="status">等待电视连接</p><h1 style="color:#78edd6">'+host+':'+code+'</h1><p>在电视遥控版顶部选「电脑」，输入上面这行，再选「使用此电脑」。</p><p>请保留这个窗口。搜索时这里会切换到官网。命令窗口会显示连接记录。</p></body>');
 page.context().on('page',other=>{if(other!==page)other.close().catch(()=>{});});
 const server=serve(host,code,page);
 server.on('listening',()=>console.log('在电视的「电脑」中输入',host+':'+code,'\n仅供可信家庭网络使用。关闭浏览器即停止服务。'));
 browser.on('disconnected',()=>server.close());
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={serve,query};
