/* ARC owner-safe installed PWA update; original session never autosaved or discarded. */
(()=>{
 'use strict';
 if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
 let shown=false,approved=false,worker=null,notice=null,interval=null;
 const api=()=>window.ARC_UPDATE_STATE;
 function message(event){
  const d=event.data||{};
  if(d.type==='ARC_UPDATE_PROBE'||d.type==='ARC_UPDATE_COMMIT_PROBE'){
   const port=event.ports?.[0];if(!port)return;
   const state=api();let ok=false,reason='ARC state unavailable in this tab.';
   try{if(state){const result=state.canUpdate();ok=d.type==='ARC_UPDATE_PROBE'?result.ok&&state.arm():state.stillArmed();reason=ok?'':result.reason||'Work changed during preflight.'}}catch(e){reason=e.message}
   port.postMessage({nonce:d.nonce,safe:ok,reason});return;
  }
  if(d.type==='ARC_UPDATE_CANCEL'){api()?.disarm();if(notice)notice.querySelector('[data-status]').textContent='Update held. Current ARC session remains open.';return;}
  if(d.type==='ARC_UPDATE_RESULT'){
   if(d.ok){approved=true;if(notice)notice.querySelector('[data-status]').textContent='All ARC tabs cleared; activating update.';}
   else{approved=false;api()?.disarm();if(notice){notice.querySelector('[data-status]').textContent='Update held: '+d.reason;notice.querySelector('[data-apply]').disabled=false;notice.querySelector('[data-later]').disabled=false;notice.querySelector('input[type=checkbox]').disabled=false;}}
  }
 }
 navigator.serviceWorker.addEventListener('message',message);
 // Freeze all user edits only during the brief two-stage update agreement.
 for(const type of ['click','input','change','drop'])document.addEventListener(type,e=>{
  if(!api()?.frozen())return;
  if(e.target?.closest?.('#arc-update-notice'))return;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(approved){approved=false;location.reload()}});
 function show(w){if(shown||!w)return;worker=w;shown=true;
  const p=document.createElement('aside');p.id='arc-update-notice';p.setAttribute('role','status');
  p.style.cssText='position:fixed;z-index:9999;bottom:12px;left:12px;right:12px;max-width:520px;margin:auto;background:#181318;color:#f7ebd8;border:2px solid #b9955a;border-radius:12px;padding:15px;font:14px system-ui;box-shadow:0 12px 34px #000a';
  const h=document.createElement('strong');h.textContent='ARC UPDATE · RECORDINGS FIRST';
  const detail=document.createElement('p');detail.textContent='ARC takes and builds may exist only in this browser tab. Export every recording, build and mix before an update; saving the project name is not an audio backup.';
  const status=document.createElement('p');status.dataset.status='';status.style.color='#eed09b';
  const row=document.createElement('label');row.style.cssText='display:flex;gap:10px;align-items:flex-start;margin:8px 0';
  const check=document.createElement('input');check.type='checkbox';check.style.cssText='min-width:22px;min-height:22px';
  const span=document.createElement('span');span.textContent='I have exported, opened and verified all takes and mixes in this tab, and accept that its in-memory session will be cleared by reloading.';row.append(check,span);
  const action=document.createElement('button');action.type='button';action.dataset.apply='';action.textContent='Apply verified update';
  const later=document.createElement('button');later.type='button';later.dataset.later='';later.textContent='Later';
  for(const b of [action,later])b.style.cssText='min-height:48px;min-width:110px;padding:10px 13px;margin:5px 8px 0 0;border:1px solid #d0ac75;border-radius:8px;background:#32242d;color:#fff0d8;font-weight:700;cursor:pointer';
  p.append(h,detail,status,row,action,later);document.body.append(p);notice=p;
  function render(){const s=api()?.snapshot();if(!s){status.textContent='Cannot verify ARC session state. Update blocked.';action.disabled=true;return}
   if(s.active){status.textContent='BLOCKED: recording, microphone permission, or audio processing is in progress.';action.disabled=true;return}
   if(s.dirty&&!s.certified){status.textContent='HOLD: '+s.sourceCount+' takes and other session media require confirmed export.';action.disabled=!check.checked;return}
   status.textContent=s.dirty?'This tab has a confirmed export acknowledgment; other ARC tabs will be checked.':'No unsaved session audio detected; other ARC tabs will be checked.';
   action.disabled=false;
  }
  check.addEventListener('change',()=>{if(check.checked){const r=api()?.certify();if(!r?.ok){check.checked=false;status.textContent='Export confirmation refused: '+(r?.reason||'state unavailable')}}else api()?.disarm();render()});
  action.addEventListener('click',()=>{const state=api()?.canUpdate();if(!state?.ok){status.textContent='Update blocked: '+(state?.reason||'unknown');render();return}
   action.disabled=true;later.disabled=true;check.disabled=true;status.textContent='Checking every ARC tab before changing the service worker…';worker.postMessage({type:'ARC_APPLY_UPDATE'});
  });
  later.addEventListener('click',()=>{if(api()?.frozen())return;api()?.disarm();if(interval)clearInterval(interval);p.remove();notice=null;shown=false});
  document.addEventListener('arc:assets-changed',render);interval=setInterval(render,750);render();
 }
 function observe(reg){if(reg.waiting)show(reg.waiting);reg.addEventListener('updatefound',()=>{
  const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&reg.waiting&&navigator.serviceWorker.controller)show(reg.waiting)});
 })}
 navigator.serviceWorker.getRegistration('./').then(r=>{if(r)observe(r)}).catch(()=>{});
})();
