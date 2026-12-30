'use strict';
var Service=require('webos-service'),api=require('./api');
var svc=new Service(require('./package.json').name);
svc.register('catalog',function(msg){
 try{api(msg.payload||{},function(result){result.returnValue=true;msg.respond(result);});}
 catch(e){msg.respond({returnValue:true,error:'请求无效'});}
});
