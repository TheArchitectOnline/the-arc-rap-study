/* Add inside existing First Edition SOUL Vault IIFE after restore(assetId).
 * Same-origin only; imported bytes must already have passed SoulProjectVault verification.
 * No auto-processing, no remote secrets, no source overwrites.
 */
(() => {
  const id = new URL(location.href).searchParams.get('arcAssetId');
  if (!id) return;
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) return;
  ready.then(v => {
    if (!v) throw Error('SOUL local Vault is unavailable');
    return restore(id).then(() => {
      const url = new URL(location.href);
      url.searchParams.delete('arcAssetId');
      history.replaceState(null,'',url);
    });
  }).catch(e => {
    const el = document.getElementById('soulVaultStatus');
    if (el) el.textContent = 'ARC handoff held: ' + e.message + '. Select the original audio file manually.';
  });
})();
