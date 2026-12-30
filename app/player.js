(function(){
'use strict';
var options,layer,video,oldFocus,timeout,fade,backFn;
var records=[];
try{records=JSON.parse(localStorage.getItem('kubbRecent14'))||[];}catch(ignore){}
function persist(){try{localStorage.setItem('kubbRecent14',JSON.stringify(records));}catch(ignore){}}
function track(id,title){
 var at=0;
 records=records.filter(function(r){if(r.id===id){at=r.at;return false;}return true;});
 var row={id:id,title:title,film:current[1],ep:current[2],at:at};
 records.unshift(row);records=records.slice(0,30);persist();return row;
}
var current;
function add(parent,tag,text){
 var n=document.createElement(tag);n.textContent=text||'';parent.appendChild(n);return n;
}
function clear(){
 clearTimeout(timeout);clearTimeout(fade);
 if(video){video.onloadedmetadata=video.ontimeupdate=video.onerror=video.onwaiting=video.onplaying=video.onpause=video.onended=null;
 video.pause();video.removeAttribute('src');video.load();video=null;}
 if(layer){document.body.removeChild(layer);layer=null;}
}
function close(){online13.stop();clear();if(oldFocus)oldFocus.focus();}
function screen(){
 clear();layer=add(document.body,'div');layer.id='screen35';
}
function action(title,fn){var b=add(layer,'button',title);b.onclick=fn;return b;}
function source(id){
 try{return localStorage.getItem('stream35-'+id)||'';}catch(e){return '';}
}
function remember(id,url){
 try{if(url)localStorage.setItem('stream35-'+id,url);else localStorage.removeItem('stream35-'+id);}
 catch(e){}
}
function show(title,id,page,goBack){
 current=page.match(/play\/([\w-]+)\?id=([\w-]+)/);var record=track(id,title);
 options=menu;oldFocus=document.activeElement;backFn=goBack;
 function menu(message){
  screen();
  add(layer,'h2',title);
  add(layer,'p',message||'官网提供的是播放页。可用自有的 MP4 或 HLS 视频直链测试本机播放。');
  var first=action(online13.paired()?'电脑打开此集':'连接说明',function(){
   if(!online13.paired()){layer.querySelector('p').textContent='返回片单，在顶部选择「电脑」并输入助手显示的地址和配对码。';return;}
   var ids=page.match(/play\/([\w-]+)\?id=([\w-]+)/);
   layer.querySelector('p').textContent='正在电脑打开，请查看电脑窗口…';
   online13.request({mode:'open',film:ids[1],ep:ids[2]},function(d){
    if(layer&&!video)layer.querySelector('p').textContent=d.ok?'已在电脑打开。画面仅显示在电脑上，可用 HDMI 连接电视。':d.error;
   });
  });
  action('离线解码测试',function(){start('check.mp4',true);});
  action('返回选集',goBack);
  add(layer,'p','本集直链　·　仅保存在本机，清空后可删除');
  var field=add(layer,'input');field.placeholder='https://…/video.mp4 或 …/index.m3u8';field.value=source(id);
  action('直接播放',function(){
   var url=field.value.trim();
   if(!/^https?:\/\/[^\s?#]+\.(mp4|m3u8)([?#][^\s]*)?$/i.test(url)){field.focus();field.placeholder='请使用 MP4 或 M3U8 直链';add(layer,'small','地址应以 .mp4 或 .m3u8 结尾，可带查询参数。');return;}
   start(url,false);
  });
  action('清除',function(){remember(id,'');field.value='';first.focus();});
  first.focus();
 }
 function start(url,test,automatic){
  screen();var v=video=add(layer,'video');v.tabIndex=0;
  var info=add(layer,'div');info.id='notice35';
  function note(s){clearTimeout(fade);info.style.display='block';info.textContent=s;}
  function fail(){if(video===v)menu('无法播放，请检查网络、视频格式或链接有效期。可在电脑上打开。');}
  function wait(){clearTimeout(timeout);timeout=setTimeout(fail,18000);note('正在缓冲…');}
  v.onerror=fail;v.onwaiting=wait;
  if(!test){
   v.onloadedmetadata=function(){
    if(record.at>=5&&record.at<v.duration-4){try{v.currentTime=record.at;}catch(ignore){}}
   };
   v.ontimeupdate=function(){
    if(!isFinite(v.duration)||v.currentTime<1)return;
    var t=Math.floor(v.currentTime);
    if(Math.abs(record.at-t)>=4){record.at=t;persist();}
   };
  }
  v.onplaying=function(){
   clearTimeout(timeout);if(!test&&!automatic)remember(id,url);
   note((test?'离线测试 · 彩色动态图与提示音':'原生播放')+'　　OK 暂停　　左右快退 / 快进　　↓ 菜单　　返回退出');
   fade=setTimeout(function(){info.style.display='none';},3500);
  };
  v.onpause=function(){clearTimeout(timeout);note('已暂停　　按 OK 继续');};
  v.onended=function(){if(!test){record.at=0;persist();}menu(test?'测试结束。若看到动态图并听到提示音，本机可播放该 H.264 / AAC 样片。':'播放结束');};
  v.onclick=toggle;v.focus();wait();v.src=url;resume();
 }
 var url=source(id);if(url)start(url,false);
 else if(online13.paired()){
  screen();add(layer,'h2','正在检查本集是否提供公开直链…');
  action('取消并返回',goBack).focus();
  var ids=page.match(/play\/([\w-]+)\?id=([\w-]+)/);
  online13.request({mode:'media',film:ids[1],ep:ids[2]},function(data){
   if(data.url&&/^https:\/\/([a-z0-9-]+\.)*(iyf|kubb)\.tv\/[^?#]+\.(mp4|m3u8)$/i.test(data.url))start(data.url,false,true);
   else menu(data.error||'本集没有可用直链。');
  });
 }else menu();
}
function resume(){var v=video,p=v.play();if(p&&p.catch)p.catch(function(err){if(video===v&&err.name!=='AbortError'&&v.onerror)v.onerror();});}
function toggle(){if(video.paused)resume();else video.pause();}
function key(e){
 if(!layer)return false;
 var k=e.keyCode,a=document.activeElement;
 if(k===8&&a.tagName==='INPUT')return true;
 if(k===461||k===27||k===8||k===413){e.preventDefault();backFn();return true;}
 if(video){
 if(k===40){e.preventDefault();options();return true;}
 if(k===13||k===415||k===19||k===37||k===39||k===412||k===417){
 e.preventDefault();
 if(k===13)toggle();else if(k===415)resume();else if(k===19)video.pause();
 else if(isFinite(video.duration))video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+((k===37||k===412)?-10:10)));
 }
 return true;
 }
 var items=layer.querySelectorAll('button,input'),i=Array.prototype.indexOf.call(items,a);
 if(k===13&&a.tagName==='BUTTON'){e.preventDefault();a.click();}
 if(k>=37&&k<=40){
 if(a.tagName==='INPUT'&&(k===37||k===39))return true;
 e.preventDefault();var j=k===38?(i>=3?i-3:0):k===40?(i<3?i+3:items.length===7&&i>=4?6:4):i+(k===37?-1:1);
 if(items[j])items[j].focus();
 }
 return true;
}
window.player35={recent:function(){return records.slice();},reset:function(){records=[];persist();},show:show,key:key,close:close,active:function(){return !!layer;}};
}());
