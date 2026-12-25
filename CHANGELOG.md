# Changelog

## Unreleased

### 2026-12-24 • Planning handoff

- Captured confirmed product decisions, scanner strategy, exclusions, safety requirements, testing plan and release sequence.
- Added root instructions for Codex and a public-facing project outline.
- No application code, actual Windows tests, CI workflow, published repository or release yet.

Original next task was milestone 1. See the dated entries below for progress.

For future entries, record version, date, changes, fixes, safety implications, test evidence and known limitations. Derive the in-app What's New summary from release entries. Keep user-specific diagnostics out of version control.

### 2026-12-24 • Interactive prototype

- Added offline sample scans, manual review, protection, mode switching, simulation, session history, diagnostics CSV, English and Persian themes. No real scanner or cleanup backend.
- Passed node tests/model.cjs and node tests/flow.cjs after fixing numeric group ordering. Browser rendering, keyboard, download and clipboard checks pending. Headless Chrome and Firefox exited 134, localhost binding denied, in-app browser blocked file URLs. Git initialization denied. No commits or remote.

### 2026-12-24 • Windows feasibility started

- Added windows/probe.cpp and a Windows Server CI workflow for an experimental static-runtime x64 build with a synthetic metadata enumeration check, elapsed time, byte size and checksum. C++ is a probe choice only. Ruby YAML parsing passed. No Windows compiler or runner available here. No executable produced or published.
- Next verify both browser sizes, then run the packaging probe on Windows and measure memory. Everything IPC, permission handling, real fallback coverage and desktop compatibility remain open.

### 2026-12-24 • Blank-page fix

- Bundled CSS and both scripts in index.html with a script hash. Added visible guidance when scripting is unavailable. Original blank screen was not reproduced in a browser.
- Passed node prototype/build.cjs, node tests/model.cjs and node tests/flow.cjs against the standalone page with a stub DOM. Mac browser check still pending.

### 2026-12-25 • Phase 2 review

- [First Windows run](https://github.com/sadraderhami/declutter/actions/runs/51762866300) failed at bc5ab94. Detailed compiler output unavailable. Explicitly linked User32 for MessageBoxW and Kernel32, separated compile and link steps and updated the checkout pin. The missing library is a suspected cause.
- Added a portable matcher, rejected offline and reparse roots and entries in the fixed fixture probe, and added six isolated CI cases. No user file scanning or cleanup added.
- Mac checks passed for the C++ matcher, both Node suites, workflow YAML parsing and git diff --check. Exercised the Python harness with a temporary stand-in for all six cases and confirmed it rejects wrong exit codes and extra files.
- Next run the revised workflow on Windows Server. Native compilation, real fixture results, RAM, desktop compatibility, Everything IPC and scanner fallback remain unverified.
