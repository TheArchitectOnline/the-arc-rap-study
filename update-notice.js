/* ARC owner-initiated PWA update. No auto reload during recording. */
(() => {
 'use strict';
 if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
 let displayed = false, updateApproved = false;
 function show(waiting) {
   if (displayed || !waiting) return;
   displayed = true;
   const banner=document.createElement('aside');banner.id='arc-update-notice';
   banner.setAttribute('role','status');
   banner.style.cssText='position:fixed;z-index:9999;bottom:12px;left:12px;right:12px;max-width:500px;margin:auto;background:#1b1718;color:#faf1e2;border:2px solid #bfa06d;border-radius:10px;padding:14px;font:14px system-ui;box-shadow:0 9px 28px #0008';
   const text=document.createElement('p');text.textContent='ARC update ready. Save or finish your recording and mix before applying. Original takes and Vault data will not be cleared.';
   const action=document.createElement('button');action.type='button';action.textContent='Apply ARC update';action.style.cssText='min-height:44px;padding:9px 17px;background:#ebcc8e;color:#1a1514;border:0;border-radius:7px;font-weight:700;cursor:pointer';
   const later=document.createElement('button');later.type='button';later.textContent='Later';later.style.cssText='min-height:44px;margin-left:8px;padding:9px 13px;background:transparent;color:#f7e8d0;border:1px solid #a58a69;border-radius:7px';
   banner.append(text,action,later);document.body.append(banner);
   later.onclick=()=>{banner.remove();displayed=false};
   action.onclick=()=>{updateApproved=true;action.disabled=true;waiting.postMessage({type:'ARC_APPLY_UPDATE'});};
 }
 function observe(reg){
   if(reg.waiting)show(reg.waiting);
   reg.addEventListener('updatefound',()=>{
     const worker=reg.installing;
     if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&reg.waiting&&navigator.serviceWorker.controller)show(reg.waiting)});
   });
 }
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updateApproved)window.location.reload()},{once:false});
 navigator.serviceWorker.getRegistration('./').then(reg=>{if(reg)observe(reg)}).catch(()=>{});
})();
