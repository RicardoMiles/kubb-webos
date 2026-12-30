(function(){
'use strict';
var box,prev,req,addr='',results=[],entries=[],query='',selected,offset=0,goBack,openFilm;
function add(tag,label,fn){
 var n=document.createElement(tag);n.textContent=label||'';if(fn)n.onclick=fn;box.appendChild(n);return n;
}
function button(label,fn){return add('button',label,fn);}
function stop(){if(req){req.onreadystatechange=null;req.abort();req=null;}}
function close(){stop();if(box)document.body.removeChild(box);box=null;if(prev)prev.focus();}
function panel(label){
 stop();
 if(!box){prev=document.activeElement;box=document.createElement('div');box.id='online';document.body.appendChild(box);}
 box.innerHTML='';add('h2',label);
}
function request(args,done,endpoint){
 stop();
 var bits=(endpoint||addr).split(':'),r=req=new XMLHttpRequest();
 args.code=bits[1];
 var timer=setTimeout(function(){if(req===r){stop();done({error:'连接超时，请检查电脑助手、同一网络及防火墙。'});}},args.mode==='ping'?6000:30000);
 r.onreadystatechange=function(){
  if(r.readyState!==4||req!==r)return;
  clearTimeout(timer);req=null;
  var data;try{data=JSON.parse(r.responseText);}catch(ignore){}
  done(data||{error:'无法连接电脑，请检查配对码、网络和防火墙。'});
 };
 try{r.open('POST','http://'+bits[0]+':17363/tv',true);
 r.setRequestHeader('Content-Type','text/plain');r.send(JSON.stringify(args));}catch(ignore){clearTimeout(timer);stop();done({error:'电视无法发送请求，请检查地址和网络。'});}
}
function setup(back){
 goBack=back;panel('连接电脑');
 add('p','在同一家庭网络的电脑上运行助手 1.3.2，再输入显示的 IP 和八位配对码。');
 var input=add('input');input.placeholder='示例 192.168.1.8:12345678';input.value=addr;
 var message=add('p','仅本次打开应用有效。配对后搜索词和所选分集会发到电脑。');
 button('使用此电脑',function(){
 var v=input.value.trim();
 if(!/^(10\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+:\d{8}$/.test(v)||v.split(':')[0].split('.').some(function(s){return +s>255||String(+s)!==s;})){message.textContent='请检查地址和配对码，中间用英文冒号分隔。';return;}
 addr='';message.textContent='正在测试电脑连接，最多等待 6 秒…';
 request({mode:'ping'},function(data){
  if(data.ok&&data.version!=='1.3.2'){message.textContent='请启动电脑助手 1.3.2 后再连接。';return;}
  if(data.ok){addr=v;goBack();return;}
  message.textContent=data.error==='查询参数不正确'?'电脑助手版本较旧，请更换为 1.3.2。':data.error||'未收到助手确认，请检查版本。';
 },v);
 });
 button('断开',function(){addr='';goBack();});button('返回',back);input.focus();
}
function search(q,back,play){
 query=q;goBack=back;openFilm=play;selected=null;results=[];offset=0;
 if(!addr){panel('连接电脑');add('p','还没连接电脑。请返回选「电脑」。');button('返回',back).focus();return;}
 panel(q?'正在搜索 · '+q:'正在读取酷播首页…');button('取消',back).focus();
 request({mode:q?'search':'home',q:q},function(data){results=data.rows||[];render(data.error);});
}
function choose(row){openFilm(row.film,row.ep,selected.title+'  /  '+row.title);}
function recent(back,play){
 goBack=back;selected=null;offset=0;
 var rows=player35.recent();
 function display(){
  panel('最近选集　'+rows.length+' 条');
  if(!rows.length)add('p','选择影片和分集后会在这里显示。');
  rows.slice(offset,offset+5).forEach(function(row){
   var label=row.title+(row.at?'　·　'+Math.floor(row.at/60)+'分'+row.at%60+'秒':'');
   button(label,function(){play(row.film,row.ep,row.title);}).className='result';
  });
  if(offset>0)button('上一页',function(){offset-=5;display();});
  if(offset+5<rows.length)button('下一页',function(){offset+=5;display();});
  button('关闭',back);
  if(rows.length)button('清空记录',function(){player35.reset();rows=[];display();});
  box.querySelector('button').focus();
 }
 display();
}
function episodes(row){
 selected=row;offset=0;panel('正在读取分集 · '+row.title);button('返回搜索',reset).focus();
 request({mode:'episodes',film:row.film},function(data){
 entries=data.rows||[];if(!entries.length&&row.ep)entries=[row];render(data.error);
 });
}
function reset(){selected=null;offset=0;render();}
function render(msg){
 var rows=selected?entries:results,size=selected?30:5;
 panel((selected?'选集 · '+selected.title:query?'在线搜索 · '+query:'酷播首页')+'　'+rows.length+' 条');
 if(msg)add('p',msg);
 rows.slice(offset,offset+size).forEach(function(r){var b=button(r.title,function(){if(selected)choose(r);else episodes(r);});b.className=selected?'choice':'result';});
 if(selected)add('div','').className='actions';
 if(offset>0)button('上一页',function(){offset-=size;render();});
 if(offset+size<rows.length)button('下一页',function(){offset+=size;render();});
 if(msg)button('重试',function(){if(selected)episodes(selected);else search(query,goBack,openFilm);});
 button(selected?'返回搜索':'关闭',selected?reset:goBack);
 box.querySelector('button').focus();
}
function key(e){
 if(!box)return false;
 var a=document.activeElement,k=e.keyCode,items=box.querySelectorAll('button,input'),i=Array.prototype.indexOf.call(items,a);
 if(a.tagName==='INPUT'&&(k===8||k===37||k===39||k===13))return true;
 if(k===461||k===27||k===8){e.preventDefault();goBack();}
 else if(k===13&&a.tagName==='BUTTON'){e.preventDefault();a.click();}
 else if(k>=37&&k<=40){e.preventDefault();var n=i+((k===37||k===38)?-1:1);var count=box.querySelectorAll('.choice').length;
 if(i<count&&k===40)n=Math.min(i+6,count);
 if(i<count&&k===38)n=Math.max(0,i-6);
 if(items[n])items[n].focus();}
 return true;
}
window.online13={recent:recent,setup:setup,search:search,request:request,stop:stop,close:close,key:key,active:function(){return !!box;},paired:function(){return !!addr;}};
}());
