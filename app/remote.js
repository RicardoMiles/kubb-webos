(function(){
'use strict';
function el(id){return document.getElementById(id);}
var pad=null,skipPop=false;
var bar=el('bar'),grid=el('grid'),help=el('help'),state={q:'',page:0,film:-1,pos:0,last:{},home:0},results=[],cols,total,buttons,field;
try{state=JSON.parse(localStorage.getItem('iyf11'))||state;}catch(ignore){}
function save(){try{localStorage.setItem('iyf11',JSON.stringify(state));}catch(ignore){}}
function node(parent,tag,text,cls){
 var n=document.createElement(tag);n.className=cls||'';n.textContent=text;parent.appendChild(n);return n;
}
function btn(parent,label,action,cls){
 var b=node(parent,'button',label,cls);b.onclick=action;return b;
}
function clean(v){return v.toLowerCase().replace(/[\s·:：？?，。！、-]/g,'');}
function focus(i){if(buttons[i])buttons[i].focus();}
function push(view){try{history.pushState({iyf:view},'',location.href);}catch(ignore){}}
function back(){
 if(history.state&&history.state.iyf){history.back();return;}
 unwind();
}
function unwind(){
 if(player35.active())player35.close();
 else if(online13.active()){online13.close();bar.lastChild.textContent=online13.paired()?'已连接':'电脑';}else if(pad)closePad();
 else if(state.film>=0)home();
}
window.addEventListener('popstate',function(){if(skipPop){skipPop=false;return;}unwind();});
function home(){state.film=-1;draw();focus(state.home);}

function play(i){
 var f=films[state.film];state.last[f[0]]=state.pos=i;
 save();push('player');
 player35.show(f[1]+'　/　链接 '+(i+1),f[0]+'-'+f[3][i],'https://www.kubb.tv/play/'+f[0]+'?id='+f[3][i],back);
}
function detail(i,index){
 push('detail');state.home=index;state.film=i;state.pos=state.last[films[i][0]]||0;draw();
}
function card(i,index){
 var f=films[i],b=btn(grid,'',function(){detail(i,index);},'card');
 var art=node(b,'span',f[1].charAt(0),'art');
 if(/^https:\/\/static\.iyf\.tv\//.test(f[2])){
 var img=node(art,'img','');img.alt='';img.onerror=function(){this.style.display='none';};img.src=f[2].replace('static.iyf.tv','static.kubb.tv');
 }
 node(b,'span',f[1],'label');node(b,'span',f[3].length===1?'单条':f[3].length+' 个链接','tag');
}
function list(){
 grid.innerHTML='';results=[];
 var q=clean(state.q);
 films.forEach(function(f,i){if(!q||[f[1],f[4],f[5]].some(function(s){return clean(s).indexOf(q)>=0;}))results.push(i);});
 total=Math.max(1,Math.ceil(results.length/10));state.page=Math.min(total-1,Math.max(0,state.page));
 results.slice(state.page*10,state.page*10+10).forEach(card);
 buttons=grid.getElementsByTagName('button');
 if(!results.length)node(grid,'p','本地片单没有匹配项。可清空搜索，或选择在线搜索。');
 el('count').textContent=results.length+' 部　 /　 '+(state.page+1)+' 页，共 '+total+' 页';
 save();
}
function turn(d){
 if(state.page+d<0||state.page+d>=total)return;
 state.page+=d;list();focus(d>0?0:Math.max(0,buttons.length-5));
}
function showPad(){push('pad');
 pad=node(document.body,'div','','pad');
 var title=node(pad,'p','');
 function update(){title.textContent=(state.q||'输入拼音或首字母')+'　 /　 '+results.length+' 部';}
 update();
 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').concat(['删除','清空','完成','返回']).forEach(function(c){
 btn(pad,c,function(){
 if(c==='完成'||c==='返回'){back();return;}
 field.value=c==='清空'?'':c==='删除'?state.q.slice(0,-1):state.q+c;
 field.oninput();update();
 });
 });
 pad.children[1].focus();
}
function closePad(){
 document.body.removeChild(pad);pad=null;
 if(buttons.length)focus(0);else bar.children[5].focus();
}
function draw(){
 bar.innerHTML='';grid.innerHTML='';field=null;
 if(state.film<0){
 cols=5;field=node(bar,'input','');field.placeholder='片名 / 本地拼音首字母';field.value=state.q;
 field.oninput=function(){bar.children[5].textContent=this.value.trim()?'在线搜索':'酷播首页';state.q=this.value;state.page=0;list();};
 btn(bar,'字母键盘',showPad);
 btn(bar,'清空',function(){field.value='';field.oninput();field.focus();});
 btn(bar,'上一页',function(){turn(-1);});btn(bar,'下一页',function(){turn(1);});
 btn(bar,state.q.trim()?'在线搜索':'酷播首页',function(){
 var q=field.value.trim();
 if(/^\.+$/.test(q)){field.focus();return;}
 push('online');online13.search(q,back,function(film,ep,title){
 push('player');player35.show(title,film+'-'+ep,'https://www.kubb.tv/play/'+film+'?id='+ep,back);
 });
 });
 btn(bar,'最近',function(){
  push('online');online13.recent(back,function(film,ep,title){
   push('player');player35.show(title,film+'-'+ep,'https://www.kubb.tv/play/'+film+'?id='+ep,back);
  });
 });
 btn(bar,online13.paired()?'已连接':'电脑',function(){push('online');online13.setup(back);});
 help.textContent='「最近」可查看选集记录。连接电脑后选「酷播首页」，或输入片名后选「在线搜索」。';
 list();if(buttons.length)focus(state.home<buttons.length?state.home:0);else field.focus();
 }else{
 cols=10;var f=films[state.film];
 btn(bar,'‹ 片单',back);
 node(bar,'span',f[1],'').id='name';
 el('count').textContent='选择分集　 /　 '+f[3].length+' 个链接';
 f[3].forEach(function(id,i){btn(grid,('0'+(i+1)).slice(-2),function(){play(i);},state.last[f[0]]===i?'ep on':'ep');});
 buttons=grid.getElementsByTagName('button');focus(state.pos);
 help.textContent='按官网站点地图顺序编号，可能与正片集数不同。OK 选择播放方式。';
 }
 save();
}
document.addEventListener('keydown',function(e){
 if(player35.key(e)||online13.key(e))return;
 var k=e.keyCode,a=document.activeElement,idx=Array.prototype.indexOf.call(buttons,a),top=Array.prototype.indexOf.call(bar.children,a);
 if(pad){
 e.preventDefault();
 var n=Array.prototype.indexOf.call(pad.children,a);
 if(k===461||k===27||k===8)back();
 else if(k===13&&n>0)a.click();
 else if(k>=37&&k<=40){var j=n+({37:-1,38:-8,39:1,40:8})[k];if(j>0&&j<=40)pad.children[j].focus();}
 return;
 }
 if(k===461||k===27||k===8){
 if(a===field && field && k===8)return;
 if(state.film>=0){e.preventDefault();back();}else if(state.q){e.preventDefault();state.q='';state.page=state.home=0;draw();}
 return;
 }
 if(k===13){
 if(field&&a===field){if(buttons.length&&field.value){e.preventDefault();focus(0);}return;}
 if(a&&a.tagName==='BUTTON'){e.preventDefault();a.click();}return;
 }
 if(k<37||k>40)return;
 if(field&&a===field&&field.value&&((k===37&&field.selectionStart>0)||(k===39&&field.selectionEnd<field.value.length)))return;
 e.preventDefault();
 if(idx<0){
 if(k===40)focus(0);
 else if(k===37||k===39){var next=bar.children[top+(k===37?-1:1)];if(next&&next.tagName!=='SPAN')next.focus();}
 return;
 }
 if(k===38&&idx<cols){bar.firstChild.focus();return;}
 var dest=idx+({37:-1,38:-cols,39:1,40:cols})[k];
 if(k===40&&dest>=buttons.length&&Math.floor(idx/cols)<Math.floor((buttons.length-1)/cols))dest=buttons.length-1;
 if(dest>=buttons.length&&state.film<0)turn(1);
 else if(dest<0&&state.film<0)turn(-1);
 else focus(dest);
});
if(history.state&&(history.state.iyf==='player'||history.state.iyf==='online')){skipPop=true;history.back();}
else if(state.film>=0&&!history.state)push('detail');
draw();
}());
