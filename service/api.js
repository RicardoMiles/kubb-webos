'use strict';
var https=require('https'),qs=require('querystring'),fs=require('fs');
var host='api.tripdata.app',roots=fs.readFileSync(__dirname+'/roots.pem','ascii').match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
function request(path,args,post,done){
 var finished=false,timer,req;
 function finish(error,list){if(finished)return;finished=true;clearTimeout(timer);done(error,list);}
 function fail(e){finish('网络错误 '+(e.code||'TLS')+'，请检查网络和电视时间。');}
 req=https.request({hostname:host,servername:host,ca:roots,rejectUnauthorized:true,agent:false,
  path:'/api/'+path+(post?'':'?'+qs.stringify(args)),method:post?'POST':'GET',
  headers:{'User-Agent':'LG-webOS-Kubb-Client/2.0.0','Accept':'application/json','Connection':'close'}},function(res){
  var data='';res.setEncoding('utf8');
  res.on('error',fail);
  res.on('data',function(chunk){if(finished)return;data+=chunk;if(data.length>3500000){finish('返回内容过大');req.abort();}});
  res.on('end',function(){
   if(finished)return;
   if(res.statusCode!==200)return finish('服务返回 HTTP '+res.statusCode);
   var j;try{j=JSON.parse(data);}catch(e){return finish('服务没有返回有效数据');}
   if(j.ret!==200||!j.data||!Array.isArray(j.data.list))return finish('服务返回 '+String(j.ret)+'　'+String(j.msg||'暂无数据').slice(0,45));
   finish(null,j.data.list);
  });
 });
 req.on('error',fail);timer=setTimeout(function(){finish('连接超时，请重试');req.abort();},13000);req.end();
}
function text(s){return String(s||'').slice(0,70);}
function media(s){return typeof s==='string'&&/^[0-9A-Za-z_,.-]{1,100}$/.test(s);}
function numeric(v){return /^\d{1,12}$/.test(String(v));}
module.exports=function(a,send){
 var type=a.mode,q=text(a.q).trim(),id=a.id;
 function error(s){send({error:s});}
 function list(err,rows){
  if(err)return error(err);
  var mapped=[];
  rows.forEach(function(r){
   if(!r)return;
   if(type==='home'&&r.title)mapped.push({title:text(r.title)});
   if(type==='search'&&media(r.mediaId)&&r.title)mapped.push({title:text(r.title),id:r.mediaId,info:[text(r.mediaType),text(r.updateStatus)+(r.updateCount||''),text(r.actor)].filter(Boolean).join(' · ').slice(0,52)});
   if(type==='episodes'&&numeric(r.episodeId))mapped.push({id:id,ep:r.episodeId,title:text(r.episodeTitle||r.groupName||mapped.length+1),kind:numeric(r.videoType)?r.videoType:1,res:numeric(r.resolution)?r.resolution:'576',vip:!!r.isVip});
  });
  var start=numeric(a.offset)?Number(a.offset):0;
  send({rows:mapped.slice(start,start+60),total:mapped.length});
 }
 if(type==='home')return request('Home/GetHotSearch',{},true,list);
 if(type==='search'&&q)return request('List/GetTitleGetData',{SearchCriteria:q},false,list);
 if(!media(id))return error('请先输入片名');
 if(type==='episodes')return request('Video/VideoChooseGather',{mediaId:id},false,list);
 if(type!=='play'||!numeric(a.ep)||!numeric(a.kind)||!numeric(a.res))return error('缺少分集信息');
 request('Video/getplayData',{mediaId:id,videoId:a.ep,resolution:a.res,videoType:a.kind},false,function(err,rows){
  if(err)return error(err);
  var free=rows.filter(function(r){return r&&r.isDefault&&r.isVip===false&&r.isLimit===false&&r.mediaId===id&&typeof r.mediaUrl==='string'&&/^https:\/\/[a-z0-9.-]+\/[^?#]*\.(m3u8|mp4)(\?|$)/i.test(r.mediaUrl);});
  if(!free.length)return error('本集没有可直接播放的免费默认线路。请换一集或使用官方客户端。');
  var r=free[0];send({url:r.mediaUrl,quality:text(r.resolutionDes||r.resolution)});
 });
};
