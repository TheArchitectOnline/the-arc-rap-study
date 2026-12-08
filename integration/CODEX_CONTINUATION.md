# THE HØUSE — Owner ARC → SOUL handoff staging / 8 December 2026

**Boundary:** existing HØUSE First Edition and ARC, **no new application**, no protected deployment, no auth or payments, no automatic publication. This is a **draft experimental candidate** on branch `house-owner-handoff-20261208`, NOT a live route.

## Sources and authority
- ARC original `index.html` on `main`: Git blob `b5169bc319a16f56228997afe75221159b33262f`. The branch keeps this app, adds a small adapter and `owner-handoff.js` only. Use exact SHA comparison before adopting.
- Existing First Edition: `THE-HOUSE-FIRST-EDITION.zip`; `web/soul/index.html`, `web/reflection/assets/soul-vault.js`, `web/reflection/assets/reflection-soul-handoff.js`. SOUL Vault uses origin-scoped IndexedDB+OPFS, immutable source bytes, SHA-256 verification; REFLECTION already imports verified SOUL assets.
- Earlier R4 user file ID `1vi-C2_cJGL6jgUDK0OYgY5pphvXJ_2R0` returned Drive 404 through this linked account. Do not assume its exact bytes or reconstruct it.
- Latest refinement checkpoint ID `1h9l8xmE3hL8d5EfJ-Xup-9prQUd6lx22` read; MASH beat precision blocked, REFLECTION 720×1280/30 fps experimental export passed, native SOUL encoder streamed past 131 s but original stall not fully explained.

## Installation into EXISTING private HØUSE project (Codex continuation)
1. **Do not deploy this GitHub ARC branch or create another Vercel project.** Inspect the existing private guest entrance's real deployment repo and routes. Take a backup/snapshot and confirm HØUSE Key restrictions.
2. Mount **this original ARC app** as `/arc/` of the **same HTTPS origin** used for First Edition `/soul/` and `/reflection/`. Keep original ARC assets (manifest.webmanifest, sw.js) and its existing behavior; review PWA service-worker registration scope so it cannot take over other instruments.
3. Ensure actual existing Vault source at `/reflection/assets/soul-vault.js` is served and ARC `owner-handoff.js` is served. ARC branch's HTML expects `../reflection/assets/soul-vault.js` and `owner-handoff.js`.
4. Patch existing `/soul/index.html` *within its existing Vault closure after `restore(assetId)` is defined* with `integration/SOUL_ARRIVAL_PATCH.js`. It validates the UUID and calls existing `ready` / `restore`; no direct raw-byte route, no new permissions.
5. Confirm existing `/reflection/` keeps its own original SOUL Vault selector. Keep MASH's **existing route**; the ARC link `../mash/` is only valid if that route is actually present (fix link or hide it if not).
6. Test via **existing private guest entrance** with owner session: import owner WAV/MP3 in ARC; preview; build vocal; mix with a separate instrumental; save WAV/MP3; check browser download completion and SHA-256; Send to SOUL via verified OPFS+IndexedDB; `arcAssetId` restored on SOUL; KEEP or reject; open REFLECTION vault. Test browser reload, canceled download, corrupt bytes, unsupported codec, low quota, cross-origin denial, and two tabs.
7. Measure long-audio export (>131 s) without relying on unverified native ARC MP3 encoder; native SOUL processing is preserved and SOUL full-length MP3 encoder stall remains diagnostic, not automatically fixed.
8. Only after privacy/security and owner acceptance, request explicit separate authorization for **protected production deployment**. Do not merge this draft candidate automatically. No commercial charging/signing.

## Current measured acceptance
- Chromium isolated `page.set_content` harness with an actual **8.000 s WAV decoded from existing Bad.mp3**: audio playback advanced to 0.170416 seconds.
- Browser's explicit download produced 1,536,242 bytes; source and downloaded WAV SHA-256 matched: `2c5d8721e13ba6039b5c091e77ac084cf4c7eabfd97741f5867abcc715102ad6`.
- Handoff correctly fail-closed in an insecure/off-origin test. No JS page errors in that isolated harness.
- **Not accepted**: secure same-origin ARC→SOUL end-to-end, ARC on existing owner entrance, hosted download on owner's device, long-track browser mix/export, full production security.
- Container Chromium navigation to http://127.0.0.1, https:// test origin and file URLs returned `ERR_BLOCKED_BY_ADMINISTRATOR`; only isolated page content worked. This is a **real environment blocker**; do not report full hosted acceptance.

## Safety / custody
All originals and accepted private release files remain untouched. Branch only (not main), no Vercel production, no permission/auth/charging changes. REFLECTION and SOUL remain the existing instruments. MASH beat grid must remain disabled for precise synchronization.

## Rollback
Remove `owner-handoff.js` inclusion and adapter from ARC, and optional SOUL arrival snippet; preserve the original source files and Vault assets. The branch can be discarded without changing production.
