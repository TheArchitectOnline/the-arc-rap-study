/* HØUSE owner handoff acceptance: explicit source selection and immutable Vault lineage. */
(() => {
'use strict';
const api=window.ARC_OWNER_STUDIO;
if(!api)return;
const panel=document.createElement('section');panel.id='ownerHandoffPanel';
panel.setAttribute('aria-label','HØUSE audio handoff');
panel.style.cssText='margin:24px auto;padding:19px;max-width:1050px;border:2px solid #8a713e;border-radius:18px;background:#141210;color:#faf6ed;font:14px system-ui';
panel.innerHTML='<h2 style="color:#eed3a0">HØUSE · Studio handoff</h2>'+
'<p>Select the exact original take, vocal build or completed mix. No recording is chosen automatically.</p>'+
'<label for="houseSource">Recording to save or transfer</label> <select id="houseSource" style="width:100%;padding:10px;margin:8px 0;background:#f8f3e9;color:#241a12"><option value="">Choose a recording…</option></select>'+
'<div style="display:flex;gap:8px;flex-wrap:wrap"><button id="houseRefresh" type="button">Refresh recordings</button>'+
'<button id="houseSaveAudio" type="button">Save selected audio</button>'+
'<button id="houseSoulTransfer" type="button">Send selected to SOUL</button>'+
'<a href="../soul/">Open SOUL</a><a href="../mash/">Open MASH</a><a href="../reflection/">Open REFLECTION</a></div>'+
'<p id="houseHandoffStatus" role="status" aria-live="polite">Select an exact recording above.</p><div id="houseDownloadArea"></div>'+
'<small>Sources remain unchanged. No automatic mixing, beat grid, mastering, publication or charges.</small>';
const style=document.createElement('style');style.textContent='#ownerHandoffPanel button,#ownerHandoffPanel a{font:600 13px system-ui;display:inline-flex;padding:11px;border:1px solid #ae9558;border-radius:9px;color:#f8e7c5;background:#29231b;text-decoration:none;cursor:pointer}#ownerHandoffPanel button:focus-visible,#ownerHandoffPanel a:focus-visible,#houseSource:focus-visible{outline:3px solid #f9cf82;outline-offset:2px}';
document.head.appendChild(style);document.body.appendChild(panel);
const select=panel.querySelector('#houseSource'),status=panel.querySelector('#houseHandoffStatus'),area=panel.querySelector('#houseDownloadArea');
let chosen=null,operation=false,downloadUrl=null;
const setStatus=t=>{status.textContent=t};
function refresh(){
 const sources=api.sources();
 select.replaceChildren(new Option('Choose a recording…',''));
 sources.forEach((x,i)=>select.add(new Option(String(i+1)+'. '+x.kind.toUpperCase()+' · '+x.name+(x.stale?' (STALE — rebuild)':''),x.id,false,false)));
 if(chosen&&sources.some(x=>x.id===chosen.id&&x.identity===chosen.identity&&!x.stale))select.value=chosen.id;
 else{chosen=null;select.value='';releaseDownload();area.replaceChildren();}
 if(!operation)setStatus(chosen?'Selected '+chosen.name+'.':'Choose a recording; no fallback will be used.');
 return sources;
}
function choice(){
 if(!chosen)throw Error('Choose the exact recording first.');
 if(select.value!==chosen.id)throw Error('Selection changed; choose again.');
 return api.resolve(chosen.id,chosen.identity);
}
select.addEventListener('change',()=>{
 releaseDownload();area.replaceChildren();
 const id=select.value,record=api.sources().find(x=>x.id===id&&!x.stale);
 chosen=record?{id:record.id,identity:record.identity,name:record.name}:null;
 setStatus(chosen?'Selected '+chosen.name+'.':'No recording selected (stale or deleted).');
});
panel.querySelector('#houseRefresh').addEventListener('click',refresh);
document.addEventListener('arc:assets-changed',refresh);
for(const id of ['vocalGainInput','beatGainInput','bpmInput'])document.getElementById(id)?.addEventListener('input',refresh);
for(const element of ['audioInput','instrumentalInput'])document.getElementById(element)?.addEventListener('change',()=>queueMicrotask(refresh));
document.addEventListener('click',e=>{
 if(e.target?.matches?.('[data-delete], [data-build], #buildFullTrackBtn, #newBtn'))setTimeout(refresh,120);
},true);
async function bytesFor(x){
 const blob=x.blob||(await (async()=>{const r=await fetch(x.url);if(!r.ok)throw Error('Source bytes unavailable');return r.blob()})());
 if(!blob?.size)throw Error('Empty audio.');
 return blob;
}
async function digest(blob){const ab=await blob.arrayBuffer(),hash=await crypto.subtle.digest('SHA-256',ab);return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')}
function releaseDownload(){if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl=null}}
panel.querySelector('#houseSaveAudio').addEventListener('click',async()=>{
 if(operation)return;operation=true;
 try{
   const x=choice();
   let handle=null;
   if(window.isSecureContext&&typeof showSaveFilePicker==='function'){
     try{handle=await showSaveFilePicker({suggestedName:x.name})}
     catch(e){if(e.name==='AbortError'){setStatus('Save cancelled. Audio unchanged.');return;}throw e;}
   }
   const blob=await bytesFor(x);
   api.resolve(x.id,x.identity);
   releaseDownload();downloadUrl=URL.createObjectURL(blob);
   const link=document.createElement('a');link.href=downloadUrl;link.download=x.name;link.textContent='Download '+x.name+' ('+blob.size+' bytes)';
   area.replaceChildren(link);
   if(handle){const writer=await handle.createWritable();try{await writer.write(blob);await writer.close()}catch(e){try{await writer.abort()}catch(_){}throw e}
     setStatus('Saved selected recording. SHA-256 '+await digest(blob));}
   else setStatus('Exact selected audio ready. Click the visible download link to save it; download completion requires owner confirmation.');
 }catch(e){setStatus('Save held: '+e.message)}finally{operation=false;}
});
panel.querySelector('#houseSoulTransfer').addEventListener('click',async()=>{
 if(operation)return;operation=true;
 const button=panel.querySelector('#houseSoulTransfer');button.disabled=true;
 try{
   const x=choice();
   if(!window.isSecureContext||!window.SoulProjectVault)throw Error('Requires the same secure HØUSE origin. Save and manually import into SOUL.');
   const target=new URL('../soul/',location.href);
   if(target.origin!==location.origin)throw Error('Cross-origin transfer prohibited.');
   const prepared=await api.forSoul(x);
   api.resolve(x.id,x.identity);
   const hash=await digest(prepared.blob),length=prepared.blob.size;
   const vault=await SoulProjectVault.open();
   api.resolve(x.id,x.identity);
   const f=new File([prepared.blob],prepared.name,{type:/\.mp3$/i.test(prepared.name)?'audio/mpeg':'audio/wav'});
   const created=await vault.importSource(f);
   const a=await vault.getAsset(created.asset.id),verification=await vault.verifyAsset(created.asset.id);
   if(!a||a.id!==created.asset.id||a.projectId!==created.project.id||a.sha256!==hash||a.byteLength!==length||a.kind!=='source'||!a.sourceImmutable||verification.availability!=='available')
      throw Error('Vault asset identity/bytes verification failed. No navigation.');
   api.resolve(x.id,x.identity);
   target.searchParams.set('arcAssetId',a.id);
   target.searchParams.set('arcSha256',hash);
   target.searchParams.set('arcProjectId',a.projectId);
   setStatus('Source bytes and identity verified. Opening SOUL.');
   location.assign(target.href);
 }catch(e){setStatus('SOUL transfer held: '+e.message)}finally{button.disabled=false;operation=false}
});
refresh();
window.HOUSE_ARC_HANDOFF={refresh,choice,bytesFor};
})();