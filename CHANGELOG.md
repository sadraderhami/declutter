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

### 2026-12-25 • Read-only scanner feasibility

- [Packaging rerun](https://github.com/sadraderhami/declutter/actions/runs/51820206799) passed including the six cases. [First scanner comparison](https://github.com/sadraderhami/declutter/actions/runs/51825344999) passed on Windows Server 2022. Both engines matched 1,004 expected records and excluded eight entries. Missing IPC and wrong-owner scenarios returned Windows results.
- That single run measured native enumeration at 36.26 ms, peak working set 3,084,288 bytes, EXE 283,136 bytes. Everything IPC took 106.04 ms, peak scanner working set 6,500,352 bytes, EXE 286,720 bytes excluding dependencies. See TESTING.md for limits. Local C++ policy assertions and archive extraction checks passed.
- Added separate junction and denied-listing regression cases. No public binary, desktop validation, product scanner or destructive backend. Next verify strict scope and index freshness before exposing user-selected paths.

### 2026-12-25 • Integrated engineering preview

- Shared the read-only index across the Windows probe and native folder scanner. Added metadata and exact duplicate analysis, manual preview with last-copy guard, English/Persian controls, session diagnostics and masked CSV copy.
- Initial CI failed the combined Quick assertion. Moving fixtures to the runner temp directory passed without relaxing scope checks. [Windows Server run](https://github.com/sadraderhami/declutter/actions/runs/51827639884) verified analysis, controls and both scanner probes. Extended CI to exercise a hidden-window folder scan and package a seven-day review artifact. See PREVIEW.md for limits.
- No Windows desktop visual verification or product Everything integration. Remaining work includes stronger scope protections, persistent settings and cache, diagnostic exports, resource presets and release validation.

### 2026-12-25 • Mac design review

- Redesigned the sample dashboard and added storage drill-down, an Advanced folder map and separate views for built-in exclusions, session rules and skipped locations. The Windows preview is unchanged.
- Rebuilt with node prototype/build.cjs. Node policy and flow tests passed. Reviewed the 1440 × 900 dashboard and 390 × 844 English and RTL Persian protection screens in the in-app browser over loopback. Verified the sample access-denied link. Direct Safari file launch and native Windows redesign remain pending.

### 2026-12-25 • Applications design

- Added a sample read-only Applications inventory to the Mac prototype, accessible from the sidebar or Apps storage segment. Includes type filters, size/name sorting, English and Persian labels and explicit unknown usage. Native inventory remains pending. No uninstall action or change to Windows exclusions.
- Rebuilt index.html and passed node tests/model.cjs, node tests/flow.cjs and git diff --check.

### 2026-12-25 • Category review prototype

- Added English and Persian browser cleanup, temporary files and Advanced developer caches with synthetic sizes and one simulation. Protection rules now distinguish permanent safeguards, custom rules, unavailable paths and adjustable categories. Renamed the installation protection label.
- Passed node tests/model.cjs, node tests/cleanup.cjs, node tests/flow.cjs and git diff --check. In-browser checks confirmed initially clear selections, disabled sensitive categories, retained totals across screens and Advanced developer locks. No Windows or profile access changes. Native integration is pending.

### 2026-12-26 • Native dashboard

- Added sidebar navigation, on-demand desktop application listings, session history and category simulations. No uninstaller or cleanup backend. Category rules only affect samples.
- Local Clang category tests, Node model, cleanup and flow tests and git diff --check passed. [Windows Server CI](https://github.com/sadraderhami/declutter/actions/runs/51845662475) passed scanner comparisons, category checks and hidden-window navigation. The unsigned preview was 386,560 bytes. Next verify the live registry list and visual layout on Windows 10 and 11 desktops.

### 2026-12-26 • Drive selection and scan activity

- Allow fixed local NTFS drives and folders. Protect the running executable and DeclutterData without excluding all siblings. Retain default protected directories, skip uncertain entries and never elevate.
- Replaced the unlabeled capacity bar with available space while idle and stage, entry count, elapsed seconds and duplicate read volume while scanning. Reuse validation of pinned parents during enumeration. [Windows CI](https://github.com/sadraderhami/declutter/actions/runs/51847975024) passed root acceptance, exclusion, scan activity, scanner comparison and UI checks. Local C++ policy and category tests and all three Node suites passed. Added a follow-up fixture for executable siblings. Whole-drive desktop performance and coverage remain unverified.

### 2026-12-26 • Indexed scan and shared desktop UI

- Added bounded Unicode IPC with a verified running Everything 1.4.1.1032 x64 instance. Validate indexed files against current paths and metadata, skip protected locations, and fall back to Windows. Index omissions can go undetected and empty directories require Windows traversal. Added a product engine integration test.
- Embedded shared prototype styles, navigation, category simulations and a native data bridge through WebView2. Added paging, live scan activity, Windows-only engine selection and separate sample totals. DeclutterData holds the runtime profile. The original Win32 window remains a fallback. No uninstall or cleanup commands.
- [Windows Server checks](https://github.com/sadraderhami/declutter/actions/runs/51850828075) passed the product Everything and fallback paths on a synthetic 1,004-file set, Win32 checks and WebView2 rendering with checkbox selection verified in C++. Preview size 500,736 bytes. Local Node model, flow, cleanup and desktop bridge checks and Clang category and policy tests passed. Earlier iterations corrected SDK settings, local HTML navigation and render synchronization.
- Next check the visible dashboard on Windows 10 and 11, especially DPI scaling, long names and real drive performance. No measured whole-drive speedup or complete index coverage claimed.

### 2026-12-26 • Storage explorer

- Preserve metadata for all eligible files independently of cleanup suggestions. Query allocation from the open metadata handle, retain UTC dates and stream 2,048 rows per request to the local dashboard. Missing allocation stays unknown. No additional file-content reads or deletion actions.
- Added expandable, size-sorted results with file counts, parent shares, allocation, latest modification, matching extension colors and a linked treemap. Folder navigation is independent of simulation picks. Added accessible controls and retained table scroll positions.
- [Windows CI](https://github.com/sadraderhami/declutter/actions/runs/51853952344) passed after wiring the storage batch handler. Verified Mac sample drill-down, highlighting and narrow-screen layout. All five Node suites and Clang category and policy checks passed locally. A synthetic 380,000-file tree test verified totals. Real Windows drive memory, performance and layout at high DPI remain to be checked.

### 2026-12-26 • Compact storage view

- Reworked the results screen around resizable folder and extension tables, smaller rows and a larger shaded treemap. Replaced heavy folder fills with outlines and narrow labels. Added full-path tooltips, extension highlighting and proportional color bands for small grouped files. Group highlights never select files for simulation.
- Local storage, desktop, model, cleanup and flow tests passed. Added dense layout tests for 3,000 files across 30 types. Windows verification pending.

### 2026-12-26 • Storage design review

- [Previous compact build](https://github.com/sadraderhami/declutter/actions/runs/51907982930) passed Windows Server CI.
- Added browser-only Graphite, Ledger and Atlas views with a repeatable 9,238-file drive. Shared explorer colors now follow the scan across folder changes. Honor reduced motion. No scanner or cleanup command changes.
- Checked layouts and language switching in the Mac browser. Local Node storage, desktop, model, cleanup and flow tests passed. Headless Chrome aborted at launch locally. Added separate Windows Edge layout tests and synthetic screenshot artifacts. Check the workflow result before relying on Windows evidence. Owner selection and visible desktop review remain open.
- The first Windows layout job failed before uploading images. Reproduced a bundle comparison failure with CRLF sources, normalized line endings in the test and verified both CRLF and LF locally. Split the Windows job into separate checks for diagnosis.

### 2026-12-26 • Atlas selected

- Shared the map-first Atlas layout, violet controls and adjustable row height across Mac sample results and Windows WebView2. Comparison fixtures remain browser-only. No scanner or cleanup changes.
- Rebuilt both bundles. Local model, cleanup, storage, flow and desktop bridge tests passed. Windows desktop scaling and large-drive validation remain pending.

### 2026-12-26 • Windows dashboard audit

- Reviewed all eight tabs with synthetic desktop messages. Clarified preview, inventory, history, theme reset, scan location and cancellation. Rule links now focus their corresponding controls. Reduced vertical spacing on short screens.
- Added a local gallery and a Windows WebView2 tab walkthrough. Local model, cleanup, storage, flow and bridge checks passed. Real Windows desktop DPI, assistive technology and large scans still need verification.
- Windows Server 2022 run 51967652372 passed. Reviewed 18 WebView2 captures, including both language sets, a policy prompt and a sample preview. The preview put an unrelated empty file list above sample selections. Fixed the order and source label, added distinct empty states and local tests for mixed selections, pause and cancellation. The bridge tests passed locally.

### 2026-12-26 • UI designer review guide

- Expanded DESIGN.md, which ui_designer reads at startup, with Atlas button hierarchy, color and focus checks, motion guidance and a screen-by-screen evidence checklist. Verified the local agent configuration parses and references this guide. No runtime changes or agent run.

### 2026-12-26 • Atlas usability review

- Updated scan action emphasis, current-page markers, focus outlines and control spacing. Separated protection state from Edit rule and restored focus after confirmation or cancellation. Removed repeated entrance motion.
- Localized select names and added file context to Atlas actions. Keyboard users can skip the map. Compact tables keep Modified accessible by scrolling and separate file sizes from percentages.
- Windows Server baseline [51976173057](https://github.com/sadraderhami/declutter/actions/runs/51976173057) passed with 34 WebView2 captures. Local model, cleanup, storage, flow, localized names and desktop bridge tests passed. Chrome passed 18 layout cases and the keyboard walkthrough. See the UI review branch workflow for the matching post-change Windows run.
- No scanner or cleanup backend changes. Windows 10/11 desktop scaling, assistive technology and native picker testing remain open.
- [Windows Server 2022 run 51976887532](https://github.com/sadraderhami/declutter/actions/runs/51976887532) passed both jobs for f358765. Verified both screenshot archive digests and compared 34 pairs. Local synthetic Chrome checks also covered long mixed-language paths, pause, cancellation, partial results and reduced motion. The local comparison gallery is in visual-results/cycle/win-after.html.

### 2026-12-27 • Consolidated preview

- Fast-forwarded main to the reviewed Atlas build f358765. The Windows Server artifact from run 51976887532 contains a 539,136-byte x64 preview. Verified the archive digest and the executable checksum. Desktop verification and beta release remain open.

### 2026-12-27 • Scope safeguards

- Expanded the shared scanner exclusions for Windows device names, control characters, EFI, additional browser profiles and sync folders. Avoid duplicating the final separator on protected roots. The portable policy regression failed before the fix and passed after it. Added a Windows scope fixture for a configured cloud root with a trailing separator.

### 2026-12-27 • Portable preferences and resource controls

- Windows Server [52013346590](https://github.com/sadraderhami/declutter/actions/runs/52013346590) passed the scope checks. Added bounded numeric preferences and ten clearable aggregate summaries to the WebView2 dashboard. No scan target, filename, selection or sample category decision is serialized.
- Added three single-worker scheduling presets and Advanced throughput and duplicate-read figures. Local portable preferences, policy, model, cleanup, flow, storage and desktop bridge checks passed. New Windows persistence tests require the next CI run.

### 2026-12-27 • Masked exports

- The initial MSVC build rejected implicit narrowing in the validated settings command. Converted the four validated digits explicitly.
- Added user-initiated HTML, CSV and diagnostics ZIP exports using new files only. Synthetic local render and ZIP integrity checks passed. No names or paths enter these formats. The ZIP is an aggregate preview without event logs or crash records. Windows save-dialog validation remains pending.

### 2026-12-27 • Guided review

- Windows Server [52013714225](https://github.com/sadraderhami/declutter/actions/runs/52013714225) passed the preferences checks. The first export build flagged a ZIP integer width warning. After the correction [52013969453](https://github.com/sadraderhami/declutter/actions/runs/52013969453) passed both Windows jobs, including refusal to overwrite a fixture, stream rejection and independent archive checks.
- Added manual guided review of real scan suggestions. Group exact copies, show full paths and dates, preserve the last copy, and return to Atlas without losing selections. Added conservative name hints for temporary files, installers, archives and likely screenshots. No active-file or browser detection claims. Local policy, bridge, flow, storage, guided review and 880×650 synthetic English and Persian Chrome checks passed.

### 2026-12-27 • Smart scan cache

- [Guided review Windows run](https://github.com/sadraderhami/declutter/actions/runs/52014184487) passed both jobs. Added a separate opt-in cache under DeclutterData for up to 16,384 fingerprints, with explicit clearing and no stored paths. A cache hit still requires matching handle metadata. Byte comparison remains mandatory. Corrupt data disables reuse.
- Added portable serialization, corruption and invalidation checks and a Windows cold/warm comparison. Cache settings are available in WebView2. Windows 10/11 validation remains outstanding.

### 2026-12-27 • Local cache measurements

- [Windows Server 52014445250](https://github.com/sadraderhami/declutter/actions/runs/52014445250) passed the cold and repeated scan checks. The repeated scan read fewer bytes and retained a full byte comparison of both copies.
- Added a separate manual metadata check for standard browser disk caches and top-level temporary files. Restrict measurement to specific Local AppData locations, skip links and return only aggregate counts. The demo remains separate. Local bridge and guided checks passed. Added synthetic Windows fixtures for known locations, exclusions, missing data, cancellation and unchanged manifests.

### 2026-12-27 • Desktop handoff

- Both jobs in [run 52014711633](https://github.com/sadraderhami/declutter/actions/runs/52014711633) passed, including synthetic cache and Temp folder checks. Added a dismissible bilingual first-scan guide and a What’s New section. Updated the walkthrough to distinguish persistent dashboard summaries from the native session.
- Release gates include desktop validation, outstanding scanner coverage and resource checks, and licensing. No public beta release has been made.

### 2026-12-27 • Large results, accessibility and navigation

- Keep navigation at the top across pages. Reveal the selected tab on narrow screens and mirror the order in Persian.
- Limit folder pages and duplicate review to 60 entries at a time. Reuse treemap totals between interactions. Add keyboard tile navigation, accessible divider values and visible forced-color focus.
- Reuse verified ancestor handles for adjacent sibling fingerprints. Retain individual file checks and fresh byte comparison. Add synthetic scan, scale, navigation and accessibility tests. See [validation notes](docs/VALIDATION.md) for measurements and limits.

### 2026-12-27 • Stale indexed folders

- [Windows CI](https://github.com/sadraderhami/declutter/actions/runs/52017476770) passed for 19fae7a before this change.
- Reject the indexed pass when a candidate parent cannot be verified. Windows enumeration retries from scratch. This cannot detect a file omitted entirely by the index.
- Added a missing-parent regression and fallback flag checks to tests/engine.cpp. Windows execution pending. Mac model, flow, storage, desktop, guided, scale and million-file tests passed.
