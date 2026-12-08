'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const previous=fs.readFileSync(__dirname+'/fixtures/arc-sw-v2.52.js','utf8');
// Byte-exact previous v2.52 service worker (Git blob 496911b950aa9f196d9d99bfdd6f6f331aa7ec80).
const source=fs.readFileSync(__dirname+'/../src/sw.js','utf8');
let checks=0;function pass(ok,why){assert(ok,why);checks++}
function fixture(old=false){
 const store=new Map([['arc-v2-52-live',new Map()],['soul-project-vault-v01',new Map()],['reflection-v4-cache',new Map()],['house-auth-cache',new Map()],['house-arc-static-2.53',new Map()],['arc-video-custom',new Map()]]);
 const listeners={};let skip=0,claims=0,fetches=[],deletes=[];
 const caches={keys:async()=>[...store.keys()],delete:async k=>{deletes.push(k);return store.delete(k)},open:async k=>{if(!store.has(k))store.set(k,new Map());return{put:async(req,res)=>store.get(k).set(req.url,res)}},match:async(req,o)=>store.get(o?.cacheName)?.get(req.url)};
 const client=(id,path,answer)=>({id,url:'https://house.test'+path,postMessage(msg,ports){if((msg.type==='ARC_UPDATE_PROBE'||msg.type==='ARC_UPDATE_COMMIT_PROBE')&&answer)queueMicrotask(()=>ports[0].postMessage({nonce:msg.nonce,...answer()}));else if(msg.type==='ARC_UPDATE_CANCEL')answer?.('cancel')}});
 let clientList=[];const recipients=new Map(),response={ok:true,type:'basic',headers:{get:()=>''},clone(){return this}};
 let offline=false;
 const ctx={self:{registration:{scope:'https://house.test/arc/'},addEventListener:(k,f)=>listeners[k]=f,skipWaiting:async()=>{skip++},clients:{claim:async()=>{claims++},matchAll:async()=>clientList}},caches,URL,Promise,MessageChannel,clearTimeout,setTimeout,Date,Math,fetch:async req=>{fetches.push(req.url);if(offline)throw Error('offline');return response}};
 vm.runInNewContext(old?previous:source,ctx);
 const dispatch=async(type,payload={})=>{const work=[],e={waitUntil:p=>work.push(p),respondWith:p=>work.push(p),...payload};listeners[type](e);await Promise.all(work)};
 return {ctx,store,client,listeners,dispatch,setClients:v=>clientList=v,gets:()=>({skip,claims,fetches,deletes}),setOffline:v=>offline=v};
}
function request(path){return {url:'https://house.test'+path,method:'GET',mode:'cors'}}
(async()=>{
 const baseline=fixture(true);await baseline.dispatch('install');pass(baseline.gets().skip===1,'v2.52 takes over immediately');await baseline.dispatch('activate');pass(!baseline.store.has('soul-project-vault-v01'),'v2.52 actually destroyed another instrument cache');
 const f=fixture();await f.dispatch('install');pass(f.gets().skip===0,'2.54 does not automatically activate');await f.dispatch('activate');pass(f.store.has('soul-project-vault-v01')&&f.store.has('reflection-v4-cache')&&f.store.has('house-auth-cache'),'2.54 keeps foreign caches');pass(f.store.has('arc-video-custom'),'custom unrelated ARC cache not globally wiped');pass(!f.store.has('arc-v2-52-live')&&!f.store.has('house-arc-static-2.53'),'only enumerated owned legacies cleaned');
 for(const p of ['/soul/player.js','/arc/media/take.wav','/arc/','/reflection/assets/lame.js']){const before=f.gets().fetches.length;await f.dispatch('fetch',{request:request(p)});pass(f.gets().fetches.length===before,'no interception '+p)}
 await f.dispatch('fetch',{request:request('/arc/owner-handoff.js')});pass(f.gets().fetches.length===1,'allowlisted ARC static asset intercepted');
 // Waiting worker explicitly checks every open ARC tab. Response is delivered to invoking owner tab.
 function tab(id,answer){const c=f.client(id,'/arc/',answer);c.postMessage=(original=>function(msg,ports){if(msg.type==='ARC_UPDATE_RESULT'){c.results.push(msg);return}original.call(this,msg,ports)})(c.postMessage);c.results=[];return c}
 const safe=()=>({safe:true});const busy=()=>({safe:false,reason:'Recording active'});
 const owner=tab('owner',safe),other=tab('other',safe);
 f.setClients([owner,other]);await f.dispatch('message',{data:{type:'ARC_APPLY_UPDATE'},source:owner});pass(f.gets().skip===1&&owner.results.at(-1)?.ok===true,'two safe ARC tabs authorize update');
 const g=fixture();const one=g.client('one','/arc/',safe),two=g.client('two','/arc/',busy);let blocked=[];one.postMessage=(prev=>function(msg,ports){if(msg.type==='ARC_UPDATE_RESULT'){blocked.push(msg);return}return prev.call(this,msg,ports)})(one.postMessage);
 g.setClients([one,two]);await g.dispatch('message',{data:{type:'ARC_APPLY_UPDATE'},source:one});pass(g.gets().skip===0&&!blocked.at(-1).ok,'busy second tab blocks update');
 const h=fixture();const t=h.client('t','/arc/',safe),legacy=h.client('old','/arc/',null);let denied=[];t.postMessage=(prev=>function(msg,ports){if(msg.type==='ARC_UPDATE_RESULT'){denied.push(msg);return}return prev.call(this,msg,ports)})(t.postMessage);h.setClients([t,legacy]);await h.dispatch('message',{data:{type:'ARC_APPLY_UPDATE'},source:t});pass(h.gets().skip===0&&!denied.at(-1).ok,'unresponsive v2.52 tab fails closed');
 const changing=fixture();let grown=[];
 const newtab=changing.client('new','/arc/',safe);
 const incumbent=changing.client('incumbent','/arc/',()=>{changing.setClients([incumbent,newtab]);return {safe:true}});
 incumbent.postMessage=(prev=>function(msg,ports){if(msg.type==='ARC_UPDATE_RESULT'){grown.push(msg);return}prev.call(this,msg,ports)})(incumbent.postMessage);
 changing.setClients([incumbent]);await changing.dispatch('message',{data:{type:'ARC_APPLY_UPDATE'},source:incumbent});
 pass(changing.gets().skip===0&&!grown.at(-1).ok,'new ARC tab during handshake fails closed');
 const z=fixture();const outsider=z.client('outsider','/soul/',safe);z.setClients([outsider]);await z.dispatch('message',{data:{type:'ARC_APPLY_UPDATE'},source:outsider});pass(z.gets().skip===0,'cross-route request refused');
 console.log('PASS '+checks+' upgrade/cache/multi-tab cases');
})().catch(e=>{console.error(e);process.exitCode=1});
