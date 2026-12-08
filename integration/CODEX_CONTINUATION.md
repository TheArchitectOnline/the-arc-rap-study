# HØUSE owner handoff — installation and acceptance gate (8 December 2026)

**This is the existing PR #1 draft. Not a hosted owner entrance. Production, charging, signing and publication remain locked.**

## Preserve existing infrastructure
- ARC original branch main, recorded blob b5169bc319a16f56228997afe75221159b33262f. The draft adds an adapter and owner-handoff.js only to ARC.
- Use existing HØUSE private guest entrance and HØUSE Key; no new websites, accounts, domains or auth. Snapshot current deployment before changes.
- Use existing SOUL Project Vault IndexedDB+OPFS and REFLECTION source selector; no second Vault database. Preserve original recordings and 207 MB release archive.
- MASH precise beat phase is not accepted. SOUL full native encoder and REFLECTION 720x1280 30fps batches remain experimental, not automatically accepted into production.

## Exact installation candidate (NOT permission to deploy)
1. Confirm existing private guest entrance repo, HTTPS origin, actual /arc/, /soul/, /mash/ and /reflection/ route map and Key session. Snapshot deployed files and identifiers.
2. Stage branch ARC index.html and owner-handoff.js into the EXISTING /arc/ route. Keep original ARC MediaRecorder, WAV exporter and instrumental mixing.
3. Verify /reflection/assets/soul-vault.js is the original same-origin Vault with open/importSource/getAsset/verifyAsset/readAsset and SHA-256 support.
4. Insert integration/SOUL_ARRIVAL_PATCH.js INSIDE the existing SOUL Vault closure AFTER ready and restore(assetId), not as an external script (private lexical bindings).
5. Confirm actual route destinations; hide broken links. Keep ARC service worker scoped to /arc/ only, never intercepting /soul/, /mash/, /reflection/.
6. In protected owner session, import actual recording, explicitly choose take/build/mix, save audio and check download completion, transfer and verify source/project/hash and restore on SOUL, then inspect REFLECTION source. Do not trigger mastering or publication automatically.
7. Test a second tab, reload, wrong URL identity, corrupted bytes, simulated interrupted writes and low storage; retest long real track. Keep the MASH beat grid off until precision tests pass.
8. Do not merge or deploy without separate protected production approval and owner acceptance.

## Owner-state acceptance gates
- Two same-name takes must have distinct stable identities; no automatic first-take or previous-mix selection.
- Deleted selected take requires new explicit selection. New vocal build invalidates the prior mix.
- Change vocal gain, beat gain or BPM after building a mix: old mix must be marked STALE and transfer refused.
- Selection change during bytes reading or Vault transfer must refuse redirect; immutable orphan may be left and reported by reconcile without automatic deletion.
- Source WAV/MP3 validation is based on actual content (RIFF/WAVE or MPEG), not just extension; other playable formats use original ARC decoder/WAV exporter.
- Verify stored asset.id, projectId, sourceImmutable, SHA-256 and byteLength, then re-verify on SOUL arrival after reload. No fallback to latest asset.
- Corrupt OPFS bytes must fail verifyAsset/readAsset. Interrupted temp/final writing must leave no metadata commit. Reconcile can report abandoned bytes.
- Cross-origin or insecure context must fail closed to explicit manual download/import; no cross-origin storage assumption.
- Run actual full-song import, mix, save, decode and playback tests in owner's browser before protected deployment.

## Verified isolated acceptance (not hosted E2E)
- Actual 1,536,242-byte WAV audio export in isolated Chromium; input/download SHA-256 exact: 2c5d8721e13ba6039b5c091e77ac084cf4c7eabfd97741f5867abcc715102ad6.
- Original unmodified SOUL Vault in a memory-backed OPFS/metadata harness: 9 tests passed (import, SHA check, reopened instance, wrong ID, corruption, read rejection, interrupted write not committed, abandoned file reporting, second import). This is not browser real-OPFS acceptance.
- Explicit source-selection adapter mirror VM harness: 10 checks passed, covering identities, deletion, changed gain/new vocal stale mixes, and WAV conversion. Branch exact-source test is integration/test-owner-selection.cjs; GitHub Actions not yet verified.
- Container Chromium secure-site navigation blocked by administrator; owner-hosted end-to-end test remains OPEN.

## Rollback exact steps
Restore previous deployed ARC index.html from snapshot; remove only the added ARC owner-handoff.js inclusion and endpoint; remove added SOUL arrival snippet; confirm original private entrance, ARC import and playback and SOUL/REFLECTION routes. Preserve IndexedDB/OPFS and original audio. Never wipe source storage as a rollback.