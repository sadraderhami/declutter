# Roadmap

Phase 1 is available as a standalone HTML file. Desktop and mobile browser spot checks passed. Atlas is selected and the dashboard walkthrough passed on Windows Server. Phases 2–4 have a connected engineering preview. See PREVIEW.md for the tested scope. Keep this list current. Record decisions and test results without copying personal conversations.

- [ ] **1. Reviewable prototype.** Build an interactive local mock with fictional data and a clear sample-data indicator. Support the full Simple flow, Advanced mode, protected items, dry run, diagnostics, themes, RTL and keyboard navigation. Make it viewable from a Mac. Verify with a small and a large viewport.
- [ ] **2. Windows feasibility.** Windows packaging rerun passed. Scoped Everything IPC and native enumeration matched on a synthetic tree. Remaining work includes desktop validation, real scope safety, additional Everything versions, freshness checks and end-to-end resource measurements. Create a minimal native x64 build, standard public Windows CI, portable packaging experiment and synthetic fixtures. Prove Everything IPC, fallback and permission handling. Measure package size, RAM and execution. Resolve runtime compatibility before investing in UI wiring.
- [ ] **3. Scanner and analysis.** Implemented initial NTFS index, manual pause/cancel, age, size, empty and exact duplicate checks, file category hints and grouped review. Single-worker priority presets are available. A bounded optional fingerprint cache is available. Adaptive concurrency remains open. Add normalized shared index, scopes, cache, exclusions, metadata suggestions, Czkawka evaluation, exact duplicate checks, partial results, cancellation and Eco/Balanced/Performance modes.
- [ ] **4. Read-only product.** The embedded WebView2 dashboard shares prototype components and connects fixed NTFS drive and folder scans, two modes, simulation and ten portable aggregate summaries. A compact resizable folder tree, file type breakdown and shaded treemap are available in WebView2 and the Mac sample. Large-drive desktop validation remains pending. The Mac prototype includes Applications, category protection, browser cleanup and temporary/developer cache simulations. The native dashboard adds on-demand registry inventory, sample category rules, browser and temporary file simulations, on-demand cache and temporary file measurements and scan history. Desktop review, broader reporting and remaining advanced views are pending. Connect real results to both modes. Add settings, history of scans, benchmark, treemap, export, dry run, diagnostics, offline upgrades and What's New. Preserve selections across modes. Audit read-only boundary.
- [ ] **5. First public read-only beta.** Confirm licensing and attribution, verify on both target desktop versions, document gaps, publish tagged source and unsigned executable with SHA-256, notices and release notes. Use synthetic examples only. Do not imply a checksum authenticates an unsigned publisher.
- [ ] **6. Later cleanup release.** Evaluate official uninstallers, critical component protections and leftover review separately. Implement and test recycle-only cleanup and recovery in isolation, followed by separately confirmed selective purge only when safe. Do not enable these in beta.
- [ ] **7. Later enhancements.** Measure whether opt-in local logistic ordering improves review. Evaluate deeper checks separately. No implicit expansion of cleanup scope.

## Maintaining continuity

At a stopping point, note the current milestone, commands run, test results, artifacts, limitations and next concrete task in CHANGELOG.md or a short linked development note. Use small commits. No need to ask for approval at each phase. Keep remote publication and release status explicit.

## Storage design review
- [x] Three interactive alternatives with a common synthetic drive and shared explorer. See DESIGN.md.
- [x] Owner chose Atlas. Share its map-first results between the prototype and WebView2 dashboard.
- [ ] Check WebView2 parity and scaling on Windows 10 and 11 desktops.
- [x] Add a repeatable walkthrough for all eight dashboard tabs and a fictional desktop gallery for Mac review.
- [ ] Review the Windows captures alongside desktop DPI, file picker, keyboard and screen reader tests.
- [x] Reviewed the first 18 WebView2 screenshots and corrected the sample-only preview.
- [x] Refine scan actions, protection feedback and keyboard navigation. Keep Modified reachable in compact Atlas tables and check both languages at each dashboard size.

## Portable dashboard
- [x] Add display preferences, clearable count-only history and single-worker priority settings.
- [x] Add masked HTML and CSV reports and an aggregate diagnostics ZIP.
- [ ] Validate native Save dialogs and offline upgrades on Windows 10 and 11. Extend diagnostic coverage and verify resource limits.
- [x] Provide a bilingual first-scan guide, a What’s New summary and separate on-demand measurements for standard cache and temporary file folders.
- [ ] Confirm Windows 10 and 11 x64 results, review third-party notices and settle original-code license and attribution before a public beta tag.

## Scale and accessibility
- [x] Add repeatable synthetic Windows scan measurements, a million-file model check, large browser results and keyboard accessibility regression tests.
- [x] Keep a horizontal top navigation bar across dashboard pages, both languages and narrow windows.
- [ ] Validate physical SSD and HDD performance, actual desktop scaling, assistive technology and native fallback rendering on Windows 10 and 11. See TESTING.md and docs/VALIDATION.md.

## Index freshness
- [x] Reject indexed candidates with unverifiable parents and retry through Windows.
- [ ] Verify the new engine regression on Windows and test omissions during live index changes.
