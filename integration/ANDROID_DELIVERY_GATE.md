# THE HØUSE / CØRE STREET — Android clean-install and upgrade gate

8 December 2026. Existing HØUSE and instrument identities only. **Source staging, not deployment, installation, signing or commercial release.** Canonical ARC continuation: https://github.com/TheArchitectOnline/the-arc-rap-study/pull/1

## Exact recovered identities and existing update routes

| Instrument | Existing route / installation identity | Proposed delivery | Current gate |
|---|---|---|---|
| ARC | `TheArchitectOnline/the-arc-rap-study`, existing webmanifest `name: THE ARC Rap Study`, `short_name: THE ARC`, `start_url: ./`, with **no explicit `id`**. Existing `sw.js` was `arc-v2-52-live`. | Existing origin + same `/arc/` scope only; stable `sw.js`, safe waiting/owner-click update; no new APK | Source committed and isolated tests PASS; hosted Chrome install/update and owner storage PASS not established |
| SOUL | Recovered First Edition `soul/manifest.webmanifest` has **preview** ID `/soul-preview`. This is **not a verified production installed app identity**. | Keep existing private SOUL route, validate installed manifest ID/scope before any update; preserve Vault IndexedDB/OPFS. | Native audio already exercised historically; installed identity & physical upgrade HOLD |
| REFLECTION | Recovered First Edition `reflection/manifest.webmanifest` has **preview** ID `/reflection-preview`. | Existing route, existing source/Vault handoff, no change of manifest identity. | Canvas/media source candidate exists; installed identity & physical upgrade HOLD |
| MASH | Existing V0.80 isolated protected HTTPS preview; NOT an accepted installed production origin. | Existing browser/PWA path only after checking actual installed origin/scope; no wrapper APK. | Browser/Android owner installation HOLD; exact V0.80 source preserved |
| MATTER | Recovered MATTER008 experimental HTML; current Android package/installed app identity unverified. | Existing owner route after authority verified | HOLD; do not package new app |
| #PRESSUREPOINT | Existing project/media verified, deployed native/package ID unverified. | Existing HØUSE private project route | HOLD; do not invent Android package |
| HØUSE entrance | Existing owner guest route `https://loryohy.tail0348f2.ts.net/house`; HØUSE Key preserved. | Use existing protected route; no new browser app identity | Hosted owner acceptance HOLD |
| INDEX historical trial | `nz.thearchitect.index` | Preserve installed trial and original app data; **never** use owner package as its upgrade | Historical owner device not connected |
| INDEX Owner | `nz.thearchitect.index.owner`; RSA 4096 cert SHA-256 `0492267b0286e83c727b24ba955b5ccb13aeb6efac9d5de4684f16ce767c7629` from existing physical gate report | Existing Android source/PR #3, same signer for all updates; owner private key is not in repo, so **no signed APK** generated | PR #3 emulator/export proof exists; exact owner-signed install/upgrade remains HOLD |

## ARC repaired PWA deployment files

`pwa-arc/sw.js` is **exactly Git blob `b50088a0ad9467b1db633753cca90c4177495314`** staged on PR #1; `pwa-arc/update-notice.js` is **exactly Git blob `6a07edc7597ea45f36cd38b8ba6d7d71b8c503cd`**. Do not apply these to a different scope. ARC webmanifest Git blob `4f11705dc9df6a2190797b024530527fc8f3631a` is intentionally UNCHANGED.

Previously the ARC worker deleted all other cache namespaces (`caches.keys().filter(key=>key!==CACHE)`) and intercepted GETs across other routes. Repair: ARC-scoped request guard, only allowlisted static JS/CSS/manifest, no private/audio/html caching, ARC-only legacy cleanup, cache quota does not block online response, explicit owner `ARC_APPLY_UPDATE` before `skipWaiting`. ARC registration now uses `./sw.js` and `scope: './'` within its own route. Existing owner download/Vault mechanisms remain unchanged.

**Acceptance after separate protected staging authorization:** confirm true hosted ARC origin `/arc/` and service worker scope using Chrome DevTools Application panel; ensure `navigator.serviceWorker.getRegistration()` and manifest scope point at the existing app; export/snapshot IndexedDB and OPFS metadata read-only; verify worker waiting and `Apply ARC update` after recording has stopped, reload; confirm source takes, local preferences and Soul Project Vault available. Test with *actual* audio imports, microphone recording, playback, mix, export and A/B; verify files and hashes before and after. Do NOT clear site data or unregister a worker as an automated upgrade technique. Reinstall/clean profile is permissible only on a disposable separate browser profile, never the real owner profile.

## Clean and upgrade paths — verified boundaries

- **ARC clean PWA**: disposable Chrome profile on the exact current private HTTPS origin, existing manifest/install prompt. Validate installed icon launches original route and import/export. *Not run on physical device.*
- **ARC upgrade PWA**: pre-existing v2.52 cache into v2.53; 9 local service-worker tests pass, other cache namespaces remain. Owner-click update prompt 5/5 emulated. Exact real Chrome ServiceWorker/CacheStorage browser test pending.
- **SOUL/REFLECTION/MASH**: use original HTTPS routes; do not push preview manifest `id` values to installed apps. Record current installed ID and ServiceWorker scope before attempting upgrade. Current installed IDs unknown; clean/upgrade HOLD.
- **INDEX Owner**: existing native PR #3 (`https://github.com/TheArchitectOnline/the-middle-hr1-r2a-transport/pull/3`), repository's original signed owner lineage, same package and cert required. An unsigned artifact **is not** an installable owner update. No key available; signed APK build blocked. Existing historical trial `nz.thearchitect.index` stays installed separately.

## Physical device acceptance required (not executed here)

On OPPO and Tab S9 Ultra using an owner-approved test profile and protected origin: (1) record model/Android/Chrome version and true installed package IDs; (2) check source counts and project settings, never wipe site data; (3) import exact owner WAV/MP3, record through actual microphone with permission, mix and render; (4) background/foreground and process eviction/resume; (5) rotate 0/90/180/270 while playing, inspect viewport/controls and pending exports; (6) verify SHA-256 and decode final file; (7) test app update while another tab has an active recording; no silent worker takeover; (8) restart and confirm original takes, mixes and SOUL Vault SHA identities unchanged. Report actual device measurements and screenshots before PASS. Do not use a disposable fixture package as evidence for the real owner install.

For native INDEX on a test emulator/owner-authorized phone, compare `adb shell dumpsys package nz.thearchitect.index.owner` before/after version, signing, UID, user data directory and persisted row counts. APK signer fingerprint must match exact owner cert. A clean install **must not** uninstall historical trial. Upgrades use `adb install -r` only for the SAME package and SAME certificate, and only after a verified, backed-up current version. Never run a downgrade without separately accepted rollback mechanism.

## Reversible CØRE STREET overlay installer (not a deployment)

`APPLY_CORE_STREET_TXN.py /existing/private/web/root` is DRY RUN by default; with `--apply` stages **all** requested route styles AND their referenced original artwork assets with a durable preflight/rollback manifest. Rollback `--rollback` refuses to overwrite any HTML/CSS/artwork that changed after installation. Only a matching exact installed state can be reversed automatically. Source state, user audio, IndexedDB, OPFS and app preferences are never cleared. Tested apply/rollback, correct assets, developer edit conflict, and repeat upgrade in a disposable local web root.

## Measured tests in this execution

- Exact ARC branch SW JS blob verified using `git hash-object`: `b50088a0ad9467b1db633753cca90c4177495314`.
- Exact owner update UI JS blob verified: `6a07edc7597ea45f36cd38b8ba6d7d71b8c503cd`.
- VM service-worker activation/cache/fetch/update harness: **9 PASS**, preserves SOUL/REFLECTION/HØUSE cache keys.
- Transactional overlay installer: **6 PASS** (preflight, image assets, apply, modification drift HOLD, exact rollback, second clean upgrade).
- Emulated Chromium update UI 412×915: **5 PASS** (notice, reachable controls, deferral, explicit activation, app DOM retained).
- Physical OPPO/Samsung, microphone, Android screen rotation and signed APK: **NOT RUN** — no connected device, Android SDK or signing material in this workspace.
- No protected host access; no live HØUSE route update and no APK released.

## Rollback

ARC PWA candidate before deploy: discard branch commit and retain old deployed `sw.js`, `index.html` and manifest. If staged to a protected test origin later, retain old asset hash and service worker registration; never clear CacheStorage, Vault, user media, cookies or identity to force rollback. If a worker is already controlling clients, restoring server files alone does not instantly revert all active tabs; operator must inspect active/waiting workers and coordinate a safe session restart. For native INDEX, keep the last original signed APK and data backup; signing mismatch or new package ID means **HOLD**. Do not uninstall trial or owner app.

## Locked actions
No signing, APK distribution, protected production deployment, live HØUSE key/permission changes, payment, publication, or new app/repository.
