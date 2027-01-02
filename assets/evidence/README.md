# Product evidence

These images are product captures copied into the Soulcorp site from their source repositories. They are not generated illustrations.

The previous Ito native captures are historical QA references only and do not depict the new native V3 candidates. Android and Windows V3 source-integrated QA builds are not public releases; Android emulator QA is now verified; physical-device, accessibility and broader workflow acceptance remain pending. Windows V3 hosted GUI validation is still pending. The public Ito page and catalog feature the web preview; Android and Windows are coming soon. The archived preview 19 web screenshots below are real Chromium captures using only the explicitly labeled fictional demo workspace. They contain no user account or personal records. The responsive gallery now uses exact preview 42 screenshots; preview 19 remains archived. A separate session QA section archives exact V26 synthetic captures of the immediate privacy gate that still applies in V27 from a controlled two-account Chromium fixture; no real personal account or records.

| Project | Capture source | Source revision | Notes |
| --- | --- | --- | --- |
| ito. / Web V26 session QA | Exact V26 source → `assets/evidence/ito/web-v26-mobile-privacy-gate.png` and `web-v26-mobile-recovered-editor.png` | Preview 26, tested source `98f3ae73355e1d2a7a208f75626c9ee6b12011a9` | Real Chromium 390×844 with two synthetic accounts and mocked session; gate hides workspace, same-account verification recovers unsaved QA editor. Not physical-device acceptance. Original PNG SHA-256: gate `f1c760af7c397013e64c39b2e3a25747a0647797ee61ef96fa58e4028ad5c081`; recovered `23c5c05cbbd4adeba77646b60e3959d362803a058f3708196b6efbe2b1b04d8d`. |
| ito. / Web V3 (historical) | `rck1996/Ito` → `web/evidence/v19/` → `assets/evidence/ito/web-v19-*.png` | Preview 19 (2026-12-31), source 9c678dfd0a3e7b02e357da14b51cf45097c23a54 | Actual integrated responsive app; Chromium 390×844, 768×1024, 1024×768, 1440×900; fictional demo only, no real account. All nine app asset bytes verified in production. |
| ito. / Web (historical) | `https://ito.soulcorp.cc/app/?v=10#today` → `assets/evidence/ito/web-preview-10-demo.jpg` | Preview 10 (2026-12-30) | Real live Chromium screenshot, 1348 × 926 px. Explicit Modo demo / Datos ficticios. No real account or personal data. |
| ito. / Android V3 polish native QA | `rck1996/Ito` → `android/evidence/v3-polish/` → `assets/evidence/ito/android-v3-polish-*.jpg` | Tested source `87c790b5976e82d4eece50cf76a03a7f1ef5f162`; evidence commit `d5ee9efbfd49f0620d4d6218e0991c2b424c01c0`; [CI 53019612781](https://github.com/rck1996/Ito/actions/runs/53019612781) | Actual Compose QA APK, 393dp phone, 1067dp portrait tablet and 1280dp landscape tablet emulator, light/dark. Visible lane tabs, Room move persistence, detail open/close, original editor cancel tested. Three exact compressed JPEGs selected, synthetic records only. No physical-device certification or release. |
| ito. / Android V3 native QA (historical) | `rck1996/Ito` → `android/evidence/v3/` → `assets/evidence/ito/android-v3-*.jpg` | Tested source `dd6af4d4a612d9cf8088a441b50d76b9b5cf8938`; evidence commit `40321a3aa674fcf2fd5cb12cd9ab4b1f6f5f923f`; [CI 53014722802](https://github.com/rck1996/Ito/actions/runs/53014722802) | Actual native Compose QA APK, instrumented Android emulators phone 393dp and tablet 1067dp, light/dark and task move persisted in Room. Three exact compressed JPEGs (phone Today light, Tasks dark, tablet Tasks light), isolated synthetic fixtures only; no real account, physical-device certification or release. |
| ito. / Android (historical) | `rck1996/Ito.` → `artifacts/screenshots/s25-plus/` and `artifacts/screenshots/tab-s8/` | `871c8139f7618de9eb7fe96e8606b34214352e42` | Captured from Android apps on an S25+ and Tab S8. Visible records are labeled synthetic QA data in the source README. |
| ito. / Windows (historical) | `rck1996/NexusOS-Desktop` → `docs/screenshots/` | `30857d9aca73ed019b54456aa50e33eb25ee3c4d` | Native app captures from an isolated QA database with synthetic records. Repository keeps the former NEXUS OS name. |
| city. | `rck1996/Habbot` → `docs/readme/` | `15966aecfa1c29a3dac984a0e16363018c839933` | Local game captures using test accounts. |
| soul. | `rck1996/Habbot` → `docs/readme/mascota*.webp` | `15966aecfa1c29a3dac984a0e16363018c839933` | Windows companion and command captures. The site demo videos are the original local files in `soul/`. |
| blank. | `rck1996/Blank` → `docs/images/` | `47ed550c6441d063a5095853cd7954f414eb05c1` | Current README screenshots; Android uses sample data. |

See each repository README for current product capabilities, status and platform limitations.

### Android V3 initial exact JPEG SHA-256 (historical)

- `android-v3-phone_393dp_light_today.jpg`: `792dc1b27a8cc0dd38a786fd0f598d529ca588150148a930220eadbed594f0e8`
- `android-v3-phone_393dp_dark_tasks.jpg`: `b29135a98403b4456478facf34395e12cbe6b8cbe0de1c142ac6b407d2465bf1`
- `android-v3-tablet_1067dp_light_tasks.jpg`: `8774c076e800b5124b0fbc9e04537f130570994478f3397672224e344771e7e5`

### Android V3 polish exact JPEG SHA-256

- `android-v3-polish-phone_393dp_light_today.jpg`: `f9a0c5f2c549a09ae4737df1cfc2d87bffc55c60528ba2056f56ead7a3561254`
- `android-v3-polish-phone_393dp_dark_tasks.jpg`: `8f4758140c05e3b3a5a4dffec7a2a2264d0d6e9903572fc4ab31929cb3048baa`
- `android-v3-polish-tablet_landscape_1280dp_light_detail.jpg`: `e18441d687ab4cf2027da8c732a196a0f63caef685b5c57d13ac2ea82d565562`

## Ito preview 42 — current web evidence

Exact original PNGs from Chromium Actions run [53236872906](https://github.com/rck1996/Ito/actions/runs/53236872906), artifact ID 18441395952, SHA256 ZIP `6bb35e998ea762e4aa39ba5a8a5ec4c59bf3bce507d30cac19eb5a406631b1ee`; source commit `ea3397cdd1fbeae763d770333f75f807fad70847`. All four CI jobs passed. Files are renamed without editing pixels, and show only synthetic demo data. The public page does not advertise the private Connect pilot as a public integration. Phone 390×844, tablet portrait 768×1024, tablet landscape 1024×768 and desktop 1440×900. These are browser QA captures, not physical device certification.
