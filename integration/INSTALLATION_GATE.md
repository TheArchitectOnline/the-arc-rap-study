# THE HØUSE | FINAL OWNER DELIVERY INSTALLATION GATE

**Canonical continuation: draft PR #1**, `house-owner-handoff-20261208`. This file is an installation contract for the **existing protected private HØUSE entrance**. It is **not authority to merge, deploy, or alter authentication**.

## Source manifest

- Existing ARC: `index.html` (original source plus explicit owner source picker adapter and guarded mix export).
- Existing ARC: `owner-handoff.js` (owner-selected save and verified SOUL Vault handoff).
- Existing SOUL First Edition: `integration/SOUL_ARRIVAL_PATCH.js` (insert *inside* the existing SOUL Vault closure; `ready` and `restore` are private bindings).
- Regression suite: `integration/test-owner-selection.cjs`, `integration/test-soul-arrival.cjs`, `integration/test-mix-races.cjs`.
- Continuity contract: `integration/CODEX_CONTINUATION.md`.
- Unchanged: existing guest entrance, Key, SOUL R5, MASH, REFLECTION, original owner audio, accepted 207MB release ZIP.

## One-repository staging, no production mutation

From an authenticated machine with the existing HØUSE and ARC checkouts:

```sh
git -C <EXISTING_ARC_REPO> fetch origin house-owner-handoff-20261208
git -C <EXISTING_ARC_REPO> worktree add --detach <PRIVATE_STAGE>/arc-owner origin/house-owner-handoff-20261208
cd <PRIVATE_STAGE>/arc-owner
node integration/test-owner-selection.cjs
node integration/test-soul-arrival.cjs
node integration/test-mix-races.cjs
```

Use the actual existing HØUSE route-map and deployment configuration. **Do not invent /arc/ or /soul/ routes**; verify their true base paths and rewrite relative links before staging. Snapshot the current protected HØUSE deployment commit, files and access controls to a private backup.

Make an **overlay in a detached staging worktree**, not a live push:
1. Replace only ARC's existing private route implementation with `index.html` and `owner-handoff.js`, retaining the source app's existing PWA assets.
2. Retain the original `/reflection/assets/soul-vault.js` and IndexedDB/OPFS database; never create a second Vault.
3. Add SOUL arrival snippet to its existing lexical closure after `ready` and `restore(assetId)`. Do not add it as a separate external script.
4. Keep existing HØUSE Key and same-origin HTTPS guest session. Validate service worker scope does not intercept unrelated instrument routes.
5. For MASH and REFLECTION, retain verified existing instrument routes; do not claim or enable precise MASH beat sync. REFLECTION HQ batching and SOUL long-duration native encoding remain experimental unless independently accepted on the target device.

## Browser acceptance — fail closed

- Import two real recordings with identical names and lengths but different content; explicit stable selection must send the intended one.
- Build vocals twice; old build/mix must become stale. Delete selected take and re-select; old selection must be refused.
- Start a mix, then change the source vocal, beat File, decoded beat buffer, controls, or start another mix during decoding. Out-of-date jobs must not publish `__arcLastMix`.
- On real HTTPS guest origin, transfer selected actual WAV/MP3/other decoded source via the original SOUL Project Vault, then reload SOUL and match `assetId`, `projectId`, `sha256`, `byteLength`, immutable source. Reject wrong ID, corrupt bytes, interrupted OPFS writes and quota exhaustion without redirect or deleting originals.
- ARC Save: user must confirm actual browser download completion and decode playable audio; do not infer completion from creation of an object URL.
- Test sequential and overlapping uploads, same-origin second tab, stale metadata after reload, storage quota/corruption, cancel/retry.
- Confirm SOUL native processing and REFLECTION native media load via the existing instrument UI with no charge/publication.
- Ensure HØUSE Key and guest access remain as approved before changing any protected route.

## Acceptance receipts and limits

Committed tests were executed from tool-retrieved exact test code against the corresponding PR source sections in local Node v22, because container DNS cannot clone github.com; 15/15 selection, 6/6 SOUL arrival, 6/6 async mix tests passed after the race fix. These are **source-extracted local tests**, not a complete authenticated production-browser E2E or GitHub Actions CI run.

Chromium command-line navigation to the isolated local server was attempted but did not produce a confirmed, inspectable DOM response. Secure-origin real IndexedDB/OPFS browser acceptance and existing owner guest entrance remains **OPEN**.

## Reversible rollback (only if separately authorised for protected staging/install)

Before any authorised change, save the original route files and host configuration under a private versioned snapshot. Remove the candidate `owner-handoff.js` inclusion, restore original ARC index, and remove *only* the ARC SOUL arrival snippet from SOUL's Vault closure. Roll back deployment to the recorded prior revision. Preserve existing SOUL Vault IndexedDB/OPFS, guest accounts, source recordings, accepted mixes and keys: **never clear local storage or revoke permissions as rollback**. Verify ARC import/playback, SOUL, MASH, REFLECTION and HØUSE guest entrance after rollback.

No merge, production deploy, charging, signing or commercial publication in this PR.


## CØRE STREET studio identity — visual-only staged refinement (8 December)
The ARC draft now includes `core-street/owner-refinement.css`, with a compact embedded derivative of the exact SHA-verified 10-item CØRE STREET TYPOGRAPHY UI ART source. `index.html` loads this sheet through one removable `<link>`; ARC's original audio/selection/Vault runtime logic is not intentionally changed by this styling commit. The day appearance follows the operating system's light color scheme; night is the default.

Do **not** promote the full local preview snapshot as the current private entrance: it is a local representation of previously recovered First Edition + ARC + MASH + REFLECTION sources, not a verified current deployment. For HØUSE, SOUL, MASH, REFLECTION and MATTER, the staged styles are overlays and must be applied to their *own confirmed authoritative source* with backups and per-instrument QA, not through a new unified template.

Acceptance: locally emulated 1365×850 desktop, 1848×1152 / 1152×1848 tablet class, 412×915 Android portrait and 915×412 landscape. Static rendered screenshots use separately decoded real WAV fixture. Rendering without instrument runtime does **not** establish recording/export functional acceptance, physical-device acceptance or hosted owner acceptance. The ARC 412px overflow was corrected; original script and control counts were unchanged in the locally staged representative pages. Repeat exact committed source-level regression tests and owner-branch functional smoke after installation; do not assume CI from CSS inspection.

Rollback: remove only the CØRE STREET link from original ARC HTML and the added `core-street/owner-refinement.css`; preserve all recordings, IndexedDB, OPFS and accepted designs. The original archive SHA is `692c17b672f3006732d3bc853684e18799fa150f5935c8c8b94d81bc140ad8c3`.
