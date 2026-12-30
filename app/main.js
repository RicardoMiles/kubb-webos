(function(){
'use strict';
function el(id){return document.getElementById(id);}
var bar=el('bar'),grid=el('grid'),nav=el('nav'),field,stack=[],view,cols=2,rec=[],bridge,timer,serial=0,v,hint,fade,stall;
try{rec=JSON.parse(localStorage.getItem('kubb2')||'[]');}catch(ignore){}
function save(){try{localStorage.setItem('kubb2',JSON.stringify(rec));}catch(ignore){}}
function add(root,tag,t){var n=document.createElement(tag);n.textContent=t;root.appendChild(n);return n;}
function btn(root,t,fn){var n=add(root,'button',t);n.onclick=fn;return n;}
function focus(n){if(n)n.focus();}
function pos(a){return Array.prototype.indexOf.call(a,document.activeElement);}
function cancel(){
 serial++;clearTimeout(timer);
 if(bridge){bridge.onservicecallback=function(){};try{bridge.cancel();}catch(ignore){}bridge=null;}
}
function call(args,done){
 cancel();var seq=serial;
 function finish(data){if(seq!==serial)return;cancel();done(data);}
 timer=setTimeout(function(){finish({error:'电视服务超时。请检查网络、电视时间和安装包。'});},18000);
 try{
  bridge=new window.PalmServiceBridge();
  bridge.onservicecallback=function(s){
   var result;try{result=JSON.parse(s);}catch(ignore){}
   if(!result||result.returnValue===false)finish({error:'电视服务不可用。'+String(result&&result.errorText||'请重新安装完整 IPK。').slice(0,110)});
   else finish(result);
  };
  bridge.call('luna://local.iyf.remote.service/catalog',JSON.stringify(args));
 }catch(e){finish({error:'无法调用 webOS 本地服务。请在电视安装独立版 IPK。'});}
}
function makeBar(){
 field=add(bar,'input','');field.placeholder='中文片名或完整拼音';field.maxLength=50;
 btn(bar,'搜索',search);btn(bar,'字母键盘',function(){go({mode:'pad'});});
 btn(bar,'热搜',home);btn(bar,'最近',function(){go({mode:'recent'});});
 btn(bar,'解码测试',function(){play(null,true);});
}
function remember(){if(view)view.index=Math.max(0,pos(grid.children));}
function go(next){remember();if(view)stack.push(view);view=next;load();}
function home(){stack=[];view={mode:'home'};field.value='';load();}
function search(){
 var q=field.value.trim();if(!q){focus(field);return;}
 if(view.mode==='pad'||view.mode==='search'||view.mode==='error'||view.mode==='episodes'){stack=[];view={mode:'search',q:q};load();}
 else go({mode:'search',q:q});
}
function back(){
 if(v){stopVideo();render();return;}
 cancel();
 if(stack.length){view=stack.pop();if(view.mode==='search')field.value=view.q;load();}
 else if(view.mode!=='home')home();
 else window.close();
}
function clear(title){
 grid.innerHTML='';nav.innerHTML='';grid.className='';el('heading').textContent=title;el('page').textContent='';
 el('help').textContent='方向键移动　·　OK 确认　·　返回键回到上一级';
}
function load(){
 cancel();var m=view.mode;
 if(m==='pad'||m==='recent'||view.rows||m==='error'){render();return;}
 clear(m==='play'?'正在获取本集播放地址…':'正在加载…');focus(btn(nav,'取消',m==='home'?function(){cancel();view.error='加载已取消';render();}:back));
 call({mode:m,q:view.q,id:view.id,offset:view.base||0},function(d){
  if(d.error){view.error=d.error;render();return;}
  view.error='';view.rows=d.rows||[];view.total=d.total||view.rows.length;render();
 });
}
function turn(dir){
 var limit=cols*5,n=(view.page||0)+dir;
 if(n>=0&&n*limit<view.rows.length){view.page=n;view.index=0;render();return;}
 var target=(view.base||0)+dir*60;
 if(target>=0&&target<view.total){view.base=target;view.page=dir>0?0:60/limit-1;view.index=0;view.rows=null;load();}
}
function recentRow(r){return rec.filter(function(x){return x.id===r.id&&x.ep===r.ep;})[0];}
function render(){
 var m=view.mode;
 clear(m==='home'?'今日热搜':m==='search'?'搜索　'+view.q:m==='episodes'?view.title+'　/　选集':m==='recent'?'最近播放':m==='pad'?'字母键盘':view.title);
 if(m==='error'||view.error){
  add(grid,'p',view.error);
  focus(btn(nav,'重试',function(){if(view.retry){var fn=view.retry;view=stack.pop();render();fn();}else{view.error='';load();}}));
  btn(nav,'返回',back);return;
 }
 if(m==='pad'){
  el('help').textContent='请输入完整拼音，例如 QINGYUNIAN。按 OK 输入，选「搜索」提交。';
  cols=8;grid.className='pad';
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').concat(['删除','清空','搜索','返回']).forEach(function(t){
   btn(grid,t,function(){if(t==='搜索')search();else if(t==='返回')back();else if(t==='清空')field.value='';else if(t==='删除')field.value=field.value.slice(0,-1);else if(field.value.length<50)field.value+=t;});
  });focus(grid.firstChild);return;
 }
 if(m==='recent'){view.rows=rec;view.total=rec.length;}
 cols=m==='episodes'?6:2;if(cols===6)grid.className='episodes';
 var rows=view.rows||[],size=cols*5,start=(view.page||0)*size,at=(view.base||0)+start;
 el('page').textContent=view.total?String(at+1)+' – '+Math.min(at+size,view.total)+'　/　'+view.total:'';
 if(!rows.length)add(grid,'p',m==='recent'?'还没有播放记录。':'暂无结果。试试中文片名或完整拼音，例如 QINGYUNIAN。');
 rows.slice(start,start+size).forEach(function(r,i){
  var b=btn(grid,(m==='home'?(at+i+1)+'　':'')+r.title+(r.vip?' · VIP':''),function(){
   if(m==='home'){field.value=r.title;search();}
   if(m==='search')go({mode:'episodes',id:r.id,title:r.title});
   if(m==='episodes'||m==='recent')play(r,false);
  });
  if(m==='episodes'&&recentRow(r))b.className='watched';
  if(m==='search'&&r.info)add(b,'span',r.info);
  if(m==='recent')add(b,'span',r.at?'续播　'+clock(r.at):'从头播放');
 });
 if(at>0)btn(nav,'上一页',function(){turn(-1);});
 if(at+size<view.total)btn(nav,'下一页',function(){turn(1);});
 if(m==='recent'&&rows.length)btn(nav,'清空记录',function(){rec=[];save();view.page=0;render();});
 if(m!=='home')btn(nav,'返回',back);else btn(nav,'刷新',home);
 if(m==='home')el('help').textContent='OK 搜索热词　·　按 ↑ 输入中文片名或完整拼音　·　按返回键退出';
 if(m==='episodes')el('help').textContent='OK 播放默认免费线路　·　播放时按 ↓ 返回选集　·　左右快退或快进 10 秒';
 focus(grid.children[view.index||0]||grid.firstChild||nav.firstChild);
}
function clock(n){n=Math.floor(n||0);return Math.floor(n/60)+':'+('0'+n%60).slice(-2);}
function note(t,hide){clearTimeout(fade);hint.style.display='block';hint.textContent=t;if(hide)fade=setTimeout(function(){if(hint)hint.style.display='none';},3600);}
function stopVideo(){
 clearTimeout(fade);clearTimeout(stall);
 if(!v)return;
 var old=v;v=null;old.onplaying=old.onpause=old.onended=old.onerror=old.onwaiting=old.ontimeupdate=old.onloadedmetadata=null;
 old.pause();old.removeAttribute('src');old.load();document.body.removeChild(old);document.body.removeChild(hint);hint=null;
}
function play(row,test){
 if(!view.rows&&view.mode!=='recent'&&view.mode!=='pad'){
 if(!test)return;
 if(!view.error&&view.mode!=='error'){view.error='已停止加载。';}
 }
 remember();cancel();
 var parent=view,title=test?'解码测试':view.mode==='recent'?row.title:view.title+'　/　'+row.title;
 function fail(msg){stopVideo();stack.push(parent);view={mode:'error',title:title,error:msg,retry:function(){play(row,test);}};render();}
 function start(data){
  if(data.error){fail(data.error);return;}
  var record=test?null:recentRow(row)||{id:row.id,ep:row.ep,kind:row.kind,res:row.res,title:title,at:0};
  var movie=v=add(document.body,'video','');v.id='movie';v.tabIndex=0;hint=add(document.body,'div','');hint.id='hint';v.focus();
  function wait(){clearTimeout(stall);stall=setTimeout(function(){if(v===movie)fail('等待视频超时。请重试，或返回首页做解码测试。');},22000);note('正在缓冲　'+title);}
  v.onerror=function(){fail('播放器错误 '+(movie.error?movie.error.code:'')+'　请重试获取新地址，或返回首页做解码测试。');};
  v.onwaiting=wait;
  v.onloadedmetadata=function(){if(record&&record.at>=5&&record.at<movie.duration-5)try{movie.currentTime=record.at;}catch(ignore){}};
  v.onplaying=function(){
   clearTimeout(stall);if(record){rec=rec.filter(function(x){return x.id!==record.id;});rec.unshift(record);rec=rec.slice(0,30);save();}
   note(title+'　'+(data.quality||'')+'　OK 暂停　左右快退 / 快进　↓ 返回',true);
  };
  v.ontimeupdate=function(){if(record&&movie.currentTime>1&&Math.abs(movie.currentTime-record.at)>=4){record.at=Math.floor(movie.currentTime);save();}};
  v.onpause=function(){clearTimeout(stall);note('已暂停　'+clock(movie.currentTime)+'　OK 继续');};
  v.onended=function(){if(record){record.at=0;save();}stopVideo();render();};
  v.onclick=toggle;wait();v.src=data.url;resume();
 }
 if(test){start({url:'check.mp4'});return;}
 clear('正在获取本集播放地址…');focus(btn(nav,'取消',function(){cancel();render();}));
 call({mode:'play',id:row.id,ep:row.ep,kind:row.kind,res:row.res},start);
}
function resume(){var m=v,r=m.play();if(r&&r.catch)r.catch(function(e){if(m===v&&e.name!=='AbortError'&&m.onerror)m.onerror();});}
function toggle(){if(v.paused)resume();else v.pause();}
document.addEventListener('keydown',function(e){
 var k=e.keyCode,a=document.activeElement,i=pos(grid.children),j=pos(bar.children),n=pos(nav.children);
 if(k===461||k===27||k===413||(k===8&&a!==field)){e.preventDefault();back();return;}
 if(v){
  if([13,19,37,39,40,412,415,417].indexOf(k)<0)return;e.preventDefault();
  if(k===40)back();else if(k===13)toggle();else if(k===19)v.pause();else if(k===415)resume();
  else if(isFinite(v.duration)){v.currentTime=Math.max(0,Math.min(v.duration-0.1,v.currentTime+((k===37||k===412)?-10:10)));note(clock(v.currentTime)+' / '+clock(v.duration),true);}
  return;
 }
 if(k===13){if(a===field){if(field.value.trim()){e.preventDefault();search();}}else if(a.tagName==='BUTTON'){e.preventDefault();a.click();}return;}
 if(k<37||k>40)return;
 if(a===field&&((k===37&&field.selectionStart>0)||(k===39&&field.selectionEnd<field.value.length)))return;
 e.preventDefault();var delta=k===37?-1:k===39?1:k===38?-cols:cols;
 if(j>=0){if(k===40)focus(grid.querySelector('button')||nav.firstChild);else focus(bar.children[j+delta]);return;}
 if(n>=0){if(k===38)focus(grid.querySelector('button')?grid.lastChild:field);else focus(nav.children[n+delta]);return;}
 if(i<0)return;
 if(i+delta<0)focus(field);
 else if(i+delta>=grid.children.length)focus(nav.firstChild||grid.lastChild);
 else focus(grid.children[i+delta]);
});
makeBar();home();
}());
