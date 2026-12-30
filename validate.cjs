var api=require('./service/api'),https=require('https'),fs=require('fs');
function result(r){if(r.error)throw Error(r.error);console.log(r.total||r.quality);return r.rows&&r.rows[0];}
api({mode:'home'},function(r){result(r);
api({mode:'search',q:'美顺与长生'},function(s){var f=result(s);console.log(f.title);
api({mode:'episodes',id:f.id},function(d){var ep=result(d);ep.mode='play';
api(ep,function(p){result(p);var opt={};
opt.headers={'User-Agent':'LG-webOS-Kubb-Client/2.0.0'};opt.ca=fs.readFileSync('service/roots.pem','ascii').match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
https.get(new URL(p.url),opt,function(resp){var body='';resp.on('data',function(c){body+=c;});resp.on('end',function(){console.log(resp.statusCode,resp.headers['content-type'],body.slice(0,7),body.match(/#EXT-X-VERSION:[0-9]+/g),body.split('#EXTINF').length-1);});}).on('error',function(e){console.log(e.code);});
});});});});
