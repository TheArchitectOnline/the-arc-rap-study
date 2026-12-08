/* ARC 2.54 existing-scope PWA. No new app or owner storage mutation. */
const ARC_CACHE_PREFIX='house-arc-static-';
const ARC_CACHE=ARC_CACHE_PREFIX+'2.54';
const ARC_LEGACY=/^arc-v[0-9]+(?:-[0-9]+)*-live$/;
const SCOPE=new URL(self.registration.scope);
const STATIC_FILES=new Set(['manifest.webmanifest','owner-handoff.js','update-notice.js','core-street/owner-refinement.css']);
const isInScope=url=>url.origin===SCOPE.origin&&url.pathname.startsWith(SCOPE.pathname);
function eligible(req){const u=new URL(req.url);return req.method==='GET'&&req.mode!=='navigate'&&isInScope(u)&&!u.search&&STATIC_FILES.has(u.pathname.slice(SCOPE.pathname.length));}
self.addEventListener('install',e=>e.waitUntil(Promise.resolve()));
function probe(client,nonce,type='ARC_UPDATE_PROBE'){return new Promise(resolve=>{
 let settled=false;const channel=new MessageChannel();
 const finish=x=>{if(settled)return;settled=true;clearTimeout(timer);channel.port1.close();resolve(x)};
 const timer=setTimeout(()=>finish({ok:false,reason:'ARC tab did not acknowledge safety; close or refresh older ARC tabs only after exporting their takes.'}),2500);
 channel.port1.onmessage=e=>{const d=e.data||{};finish(d.nonce===nonce&&d.safe===true?{ok:true}:{ok:false,reason:d.reason||'A tab has active or unsaved work.'})};
 try{client.postMessage({type,nonce},[channel.port2])}catch(_){finish({ok:false,reason:'Tab could not be checked'})}
 });}
self.addEventListener('message',event=>{
 if(event.data?.type!=='ARC_APPLY_UPDATE')return;
 event.waitUntil((async()=>{
  const requester=event.source;
  const reply=(ok,reason)=>{try{requester?.postMessage({type:'ARC_UPDATE_RESULT',ok,reason})}catch(_){}};
  if(!requester?.url||!isInScope(new URL(requester.url))){reply(false,'Update request outside the ARC route was refused.');return}
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const scoped=clients.filter(c=>{try{return isInScope(new URL(c.url))}catch(_){return false}});
  if(!scoped.length||!scoped.some(c=>c.id===requester.id)){reply(false,'Requesting ARC tab could not be verified.');return}
  const nonce=String(Date.now())+'-'+Math.random().toString(36).slice(2);
  const results=await Promise.all(scoped.map(c=>probe(c,nonce)));
  const firstFailure=results.find(r=>!r.ok);
  const secondList=firstFailure?[]:(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>{try{return isInScope(new URL(c.url))}catch(_){return false}});
  const originalIds=scoped.map(c=>c.id).sort().join('|'),secondIds=secondList.map(c=>c.id).sort().join('|');
  const tabsChanged=!firstFailure&&originalIds!==secondIds;
  const commits=firstFailure||tabsChanged?[]:await Promise.all(secondList.map(c=>probe(c,nonce+'-commit','ARC_UPDATE_COMMIT_PROBE')));
  const fail=firstFailure||(tabsChanged?{ok:false,reason:'ARC tab set changed during update verification; retry after saving all tabs.'}:null)||commits.find(r=>!r.ok);
  if(fail){scoped.forEach(c=>{try{c.postMessage({type:'ARC_UPDATE_CANCEL'})}catch(_){}});reply(false,fail.reason);return}
  // No live client has permission to record while the update is armed.
  reply(true,'All open ARC tabs checked. Activating update.');
  await self.skipWaiting();
 })().catch(err=>{try{event.source?.postMessage({type:'ARC_UPDATE_RESULT',ok:false,reason:String(err.message||err)})}catch(_){}}));
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k!==ARC_CACHE&&(k.startsWith(ARC_CACHE_PREFIX)||ARC_LEGACY.test(k))).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(!eligible(e.request))return;
 e.respondWith((async()=>{
  try{const r=await fetch(e.request);const cc=r.headers?.get('Cache-Control')||'';
   if(r.ok&&r.type!=='opaque'&&!/(?:no-store|private)/i.test(cc)){
    try{await (await caches.open(ARC_CACHE)).put(e.request,r.clone())}catch(_){/* cache quota must not interrupt online execution */}}
   return r;
  }catch(error){const cached=await caches.match(e.request,{cacheName:ARC_CACHE});if(cached)return cached;throw error}
 })());
});
