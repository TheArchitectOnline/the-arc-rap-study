/* Install INSIDE the existing SOUL Vault IIFE, following restore(assetId).
 * Source identity and SHA are checked again on reload. No automatic processing. */
(() => {
 const url=new URL(location.href);
 const assetId=url.searchParams.get('arcAssetId');
 if(!assetId)return;
 const sha=url.searchParams.get('arcSha256'),projectId=url.searchParams.get('arcProjectId');
 const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
 const hash=/^[0-9a-f]{64}$/;
 const error=e=>{const el=document.getElementById('soulVaultStatus');if(el)el.textContent='ARC transfer held: '+e.message+'. Source unchanged; select manually if needed.'};
 if(!uuid.test(assetId)||!uuid.test(projectId||'')||!hash.test(sha||'')){error(Error('Invalid ARC asset identity'));return}
 ready.then(async vault=>{
  if(!vault)throw Error('SOUL Project Vault unavailable');
  const asset=await vault.getAsset(assetId);
  if(!asset||asset.id!==assetId||asset.projectId!==projectId||asset.sha256!==sha||asset.kind!=='source'||asset.sourceImmutable!==true)throw Error('Wrong or stale ARC source identity');
  const verification=await vault.verifyAsset(assetId);
  if(verification.availability!=='available')throw Error('ARC source bytes missing or corrupt');
  const readback=await vault.readAsset(assetId);
  if(readback.asset.id!==assetId||readback.asset.sha256!==sha||readback.blob.size!==asset.byteLength)throw Error('ARC source readback mismatch');
  const digest=await SoulProjectVault.sha256(await readback.blob.arrayBuffer());
  if(digest!==sha)throw Error('ARC source SHA-256 mismatch');
  await restore(assetId);
  // Remove only the handoff markers after confirmed exact-source restoration.
  const clean=new URL(location.href);
  for(const key of ['arcAssetId','arcSha256','arcProjectId'])clean.searchParams.delete(key);
  history.replaceState(null,'',clean);
 }).catch(error);
})();