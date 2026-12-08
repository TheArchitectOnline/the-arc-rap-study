/* THE HØUSE / ARC owner handoff candidate, same-origin with existing SOUL Vault.
 * Additive UI only. Originals and protected production remain untouched.
 * Requires ARC_OWNER_STUDIO adapter in ARC's original inline script.
 */
(() => {
  'use strict';
  const api = window.ARC_OWNER_STUDIO;
  if (!api) return;
  const panel = document.createElement('section');
  panel.id = 'ownerHandoffPanel';
  panel.setAttribute('aria-label','HØUSE studio handoff');
  panel.style.cssText = 'margin:24px auto;padding:19px;max-width:1050px;border:2px solid #8a713e;border-radius:18px;background:#141210;color:#faf6ed;font:14px system-ui';
  panel.innerHTML = `<h2 style="margin:0 0 8px;color:#eed3a0">HØUSE · Studio handoff</h2>
    <p>Save your actual take, vocal build or ARC mix. Transfer to SOUL only when this ARC route is served from the same private HØUSE origin as SOUL. Nothing uploads to another account.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" id="houseSaveAudio">Save current audio</button>
      <button type="button" id="houseSoulTransfer">Send to SOUL (local Vault)</button>
      <a id="houseOpenSoul" href="../soul/">Open SOUL</a>
      <a href="../reflection/">Open REFLECTION</a>
      <a href="../mash/">Open MASH</a>
    </div>
    <p id="houseHandoffStatus" role="status" aria-live="polite">No transfer performed.</p>
    <div id="houseDownloadArea"></div>
    <small>Original recordings are never deleted. No automatic beat grid, mastering or publication.</small>`;
  const style=document.createElement('style');
  style.textContent='#ownerHandoffPanel button,#ownerHandoffPanel a{font:600 13px system-ui;display:inline-flex;padding:11px;border:1px solid #ae9558;border-radius:9px;color:#f8e7c5;background:#29231b;text-decoration:none;cursor:pointer}#ownerHandoffPanel button:focus-visible,#ownerHandoffPanel a:focus-visible{outline:3px solid #f9cf82;outline-offset:2px}';
  document.head.appendChild(style);
  document.body.appendChild(panel);
  const status=panel.querySelector('#houseHandoffStatus');
  const area=panel.querySelector('#houseDownloadArea');
  const setStatus=(message)=>status.textContent=message;
  function candidate(){
    const x=api.candidate();
    if(!x || (!x.blob && !x.url))throw Error('Import an audio take or build a mix in ARC first.');
    const name=(x.name||'ARC_AUDIO.wav').replace(/[\\/:*?"<>|]+/g,'_');
    return {...x,name};
  }
  async function blobFor(x){
    if(x.blob)return x.blob;
    const response=await fetch(x.url);if(!response.ok)throw Error('ARC recording unavailable');
    return response.blob();
  }
  function link(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.textContent='Download '+name;a.download=name;a.href=url;
    a.style.cssText='color:#eed3a0;text-decoration:underline';
    area.replaceChildren(a);return a;
  }
  panel.querySelector('#houseSaveAudio').addEventListener('click',async()=>{
    let x,handle;
    try{
      x=candidate();
      // Request picker during the actual click, before awaiting audio bytes.
      if(window.isSecureContext&&typeof showSaveFilePicker==='function'){
        try{handle=await showSaveFilePicker({suggestedName:x.name,types:[{description:'Audio file',accept:{'application/octet-stream':['.wav','.mp3','.webm','.m4a']}}]});}
        catch(e){if(e?.name==='AbortError'){setStatus('Save cancelled; recording unchanged.');return;}throw e;}
      }
      const blob=await blobFor(x);
      if(blob.size===0)throw Error('Empty audio cannot be exported.');
      const a=link(blob,x.name);
      if(handle){
        const writer=await handle.createWritable();
        try{await writer.write(blob);await writer.close();}catch(e){await writer.abort().catch(()=>{});throw e;}
        setStatus(`Saved ${x.name} (${blob.size} bytes). A direct download link remains available.`);
      }else{
        setStatus(`Audio ready (${blob.size} bytes). Use the visible download link below; this browser has no direct file picker.`);
        // Do not auto-click the link: owner must explicitly initiate download.
        a.focus();
      }
    }catch(e){setStatus('Export held: '+e.message);}
  });
  panel.querySelector('#houseSoulTransfer').addEventListener('click',async()=>{
    const button=panel.querySelector('#houseSoulTransfer');button.disabled=true;
    try{
      const x=candidate(),blob=await blobFor(x);
      if(!/\.(wav|mp3)$/i.test(x.name))throw Error('SOUL Vault accepts WAV/MP3 only; save or convert a valid audio source before transfer.');
      if(!window.isSecureContext||!window.SoulProjectVault)throw Error('SOUL Vault requires the same secure HØUSE origin. Save audio and import it manually in SOUL.');
      const vault=await SoulProjectVault.open();
      const file=new File([blob],x.name,{type:/\.mp3$/i.test(x.name)?'audio/mpeg':'audio/wav'});
      const created=await vault.importSource(file);
      const verification=await vault.verifyAsset(created.asset.id);
      if(verification.availability!=='available')throw Error('The imported asset did not pass Vault verification.');
      const target=new URL('../soul/',location.href);
      if(target.origin!==location.origin)throw Error('Cross-origin Vault access is forbidden. Save and import manually.');
      target.searchParams.set('arcAssetId',created.asset.id);
      setStatus('SOUL Vault SHA-256 verified. Opening saved source in SOUL.');
      location.assign(target.href);
    }catch(e){setStatus('SOUL transfer held: '+e.message)}finally{button.disabled=false;}
  });
  window.HOUSE_ARC_HANDOFF={candidate,blobFor};
})();
