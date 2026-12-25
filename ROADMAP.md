# Roadmap

Phase 1 is available as a standalone HTML file. Browser verification is pending. Phases 2–4 have a connected engineering preview. See PREVIEW.md for the tested scope. Keep this list current. Record decisions and test results without copying personal conversations.

- [ ] **1. Reviewable prototype.** Build an interactive local mock with fictional data and a clear sample-data indicator. Support the full Simple flow, Advanced mode, protected items, dry run, diagnostics, themes, RTL and keyboard navigation. Make it viewable from a Mac. Verify with a small and a large viewport.
- [ ] **2. Windows feasibility.** Windows packaging rerun passed. Scoped Everything IPC and native enumeration matched on a synthetic tree. Remaining work includes desktop validation, real scope safety, SDK packaging and end-to-end resource measurements. Create a minimal native x64 build, standard public Windows CI, portable packaging experiment and synthetic fixtures. Prove Everything IPC, fallback and permission handling. Measure package size, RAM and execution. Resolve runtime compatibility before investing in UI wiring.
- [ ] **3. Scanner and analysis.** Implemented initial NTFS index, manual pause/cancel, age, size, empty and exact duplicate checks. Cache and resource presets remain open. Add normalized shared index, scopes, cache, exclusions, metadata suggestions, Czkawka evaluation, exact duplicate checks, partial results, cancellation and Eco/Balanced/Performance modes.
- [ ] **4. Read-only product.** Native preview connects Windows folder scans, two modes, simulation and in-memory summaries. Persistent state, broader reporting and remaining advanced views are pending. Connect real results to both modes. Add settings, history of scans, benchmark, treemap, export, dry run, diagnostics, offline upgrades and What's New. Preserve selections across modes. Audit read-only boundary.
- [ ] **5. First public read-only beta.** Confirm repository ownership and licensing, verify on both target desktop versions, document gaps, publish tagged source and unsigned executable with SHA-256, notices and release notes. Use synthetic examples only. Do not imply a checksum authenticates an unsigned publisher.
- [ ] **6. Later cleanup release.** Implement and test recycle-only cleanup and recovery in isolation, followed by separately confirmed selective purge only when safe. Do not enable these in beta.
- [ ] **7. Later enhancements.** Measure whether opt-in local logistic ordering improves review. Evaluate deeper checks separately. No implicit expansion of cleanup scope.

## Maintaining continuity

At a stopping point, note the current milestone, commands run, test results, artifacts, limitations and next concrete task in CHANGELOG.md or a short linked development note. Use small commits. No need to ask for approval at each phase. Keep remote publication and release status explicit.
