const {chromium}=require('playwright-core'),assert=require('assert'),api=require('./service/api');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(16000);
p.on('pageerror',e=>{throw e});
await p.exposeFunction('rpc',a=>new Promise(resolve=>api(a,r=>resolve({...r,returnValue:true}))));
await p.addInitScript(()=>{
 window.PalmServiceBridge=function(){this.cancel=function(){};this.call=async function(uri,s){this.onservicecallback(JSON.stringify(await window.rpc(JSON.parse(s))))}};
 const prop=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
 Object.defineProperty(HTMLMediaElement.prototype,'src',{get:prop.get,set(value){
  if(value.indexOf('https://')===0){window.hls=/\.m3u8(\?|$)/i.test(value);value='check.mp4';}
  prop.set.call(this,value);
 }});
});
await p.goto(require('url').pathToFileURL(process.cwd()+'/app/index.html').href);
await p.waitForSelector('#grid button');console.log('hot',await p.locator('#grid button').count(),await p.locator('#bar button').evaluateAll(b=>b.map(n=>n.offsetTop)));
await p.fill('input','美顺与长生');await p.keyboard.press('Enter');await p.waitForSelector('#grid button span');await p.keyboard.press('Enter');await p.waitForSelector('.episodes button');console.log('episodes',await p.locator('.episodes button').count());
await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0);assert(await p.evaluate(()=>window.hls));console.log(await p.innerText('#hint'));
await p.keyboard.press('ArrowRight');await p.waitForTimeout(350);await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'02');
await p.getByText('最近',{exact:true}).click();console.log(await p.innerText('#grid'));await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('video')?.currentTime>8);await p.keyboard.press('Escape');await p.getByText('热搜',{exact:true}).click();await p.waitForSelector('#grid button');await p.getByText('字母键盘',{exact:true}).click();for(let k of 'QINGYUNIAN')await p.getByText(k,{exact:true}).click();await p.locator('#grid').getByText('搜索',{exact:true}).click();await p.waitForSelector('#grid button span');console.log(await p.innerText('#grid'));console.log('PASS');
}finally{await b.close()}})()
