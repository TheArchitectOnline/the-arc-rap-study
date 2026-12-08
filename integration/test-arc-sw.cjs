'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/../sw.js','utf8');
const listeners={};let skip=0,claim=0,requests=[],opened=[],deletes=[];
const store=new Map([['soul-project-vault-v01',new Map()],['reflection-v4-cache',new Map()],['house-auth-cache',new Map()],['arc-v2-52-live',new Map()],['house-arc-static-2.51',new Map()]]);
const caches={keys:async()=>[...store.keys()],delete:async key=>{deletes.push(key);return store.delete(key)},open:async key=>{opened.push(key);if(!store.has(key))store.set(key,new Map());return {put:async(req,res)=>store.get(key).set(req.url,res)}},match:async(req,opt)=>store.get(opt.cacheName)?.get(req.url)};
const response={ok:true,type:'basic',headers:{get:()=>''},clone(){return this}};
let online=true;const ctx={URL,Promise,caches,fetch:async req=>{requests.push(req.url);if(!online)throw Error('offline');return response},self:{registration:{scope:'https://house.example/arc/'},addEventListener:(name,cb)=>{listeners[name]=cb},skipWaiting:async()=>{skip++},clients:{claim:async()=>{claim++}}}};
vm.runInNewContext(source,ctx);
function event(extra={}){const promises=[],x={waitUntil:p=>promises.push(p),respondWith:p=>promises.push(p),...extra};return{x,settle:()=>Promise.all(promises)}}
function req(path,opts={}){return {url:'https://house.example'+path,method:'GET',mode:'cors',...opts}}
(async()=>{
 let e=event();listeners.install(e.x);await e.settle();assert.equal(skip,0,'must not instantly steal recording session');
 e=event();listeners.activate(e.x);await e.settle();assert.equal(claim,1);
 assert.deepEqual(deletes.sort(),['arc-v2-52-live','house-arc-static-2.51']);
 for(const keep of ['soul-project-vault-v01','reflection-v4-cache','house-auth-cache'])assert(store.has(keep),'must preserve cache '+keep);
 e=event({request:req('/soul/assets/lame.min.js')});listeners.fetch(e.x);await e.settle();assert.equal(requests.length,0,'other instruments unmanaged');
 e=event({request:req('/arc/audio/owner.wav')});listeners.fetch(e.x);await e.settle();assert.equal(requests.length,0,'owner audio uncached');
 e=event({request:req('/arc/',{mode:'navigate'})});listeners.fetch(e.x);await e.settle();assert.equal(requests.length,0,'protected HTML uncached');
 e=event({request:req('/arc/owner-handoff.js')});listeners.fetch(e.x);await e.settle();assert.deepEqual(opened,['house-arc-static-2.53']);assert.equal(requests.length,1);
 online=false;e=event({request:req('/arc/owner-handoff.js')});listeners.fetch(e.x);await e.settle();assert.equal(requests.length,2,'offline static path fetch attempted');
 e=event({data:{type:'ARC_APPLY_UPDATE'}});listeners.message(e.x);await e.settle();assert.equal(skip,1,'only explicit gesture activates update');
 console.log(JSON.stringify({pass:true,cases:9,kept:['soul-project-vault-v01','reflection-v4-cache','house-auth-cache'],deleted:deletes,scope:'https://house.example/arc/'}));
})().catch(e=>{console.error(e);process.exitCode=1});
