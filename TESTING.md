# Verification and distribution

## Three environments

1. On the developer's Mac, review the interactive mock and run portable unit tests. A browser mock cannot establish Windows integration.
2. Use a standard public GitHub Actions Windows x64 runner for deterministic builds, tests and temporary downloads. The runner is Windows Server. It cannot establish ordinary-user desktop behavior on Windows 10 and 11.
3. Test the exact candidate binary on Windows 10 and 11 x64 in disposable desktop VMs or on willing testers' PCs. The developer need not own a Windows laptop. Use read-only builds for ordinary user feedback. Record OS version, engine, permissions and failures. Never send diagnostics without the tester's agreement.

## Minimum acceptance tests

| Scenario | Expected evidence |
|---|---|
| Clean offline launch | One EXE starts without user installation. English, skippable tour, system theme, no unexpected network access or permanent service. Record actual bytes. |
| Localization and modes | Persian RTL, English LTR, long paths, keyboard, scaling, light/dark and retained selections all work. |
| Scope and engine | Test Everything running, absent, outdated, denied elevation, missing drive, non-NTFS and fallback. Confirm identical eligible sets on a controlled fixture. Never close the user's own Everything. |
| Edge paths | Unicode, long paths, nested roots, inaccessible directories, symlink cycles, junctions, hidden files, cloud placeholders, hard links and alternate data streams. No scope escape or unwanted hydration. |
| Age and emptiness | Check exact date boundaries, 0-byte files and inaccessible children. Never mark an unreadable directory empty. |
| Duplicates | Different names with identical bytes, equal sizes with different middles, same partial hashes, protected copies, file changes during hashing and simulated hash collisions. Verify bytes. No preselection or loss of last independent copy. |
| Dry run | Verify before/after fixture manifests and monitor attempted writes. Confirm no destructive code path. Check skipped reasons, partial failures, locked items and no double counting. |
| Resources | Pause, cancel and resume scans. Record first result and total time, peak RAM, CPU, bytes read, file count and throughput for cold and repeated runs. Compare actual engines on the same dataset. |
| Storage | Clear cache without losing preferences or history. Replace executable offline, test migration and read-only directory handling. |
| Privacy | Seed fake names and secrets in error messages. Inspect every file in the default ZIP, CSV and HTML. Confirm detailed export needs consent. Test rotation and crash recovery. |
| Future writes only | Disposable test volumes, unsupported recycling, interruption, replaced files, last-copy races, Undo conflicts and selective purge with unrelated bin entries. No live personal files. |

## GitHub Actions plan

Use standard windows-2022 or windows-2025 x64. Start with one small build matrix, a timeout well under six hours and read-only repository permissions for tests. Pin dependencies and third-party actions, verify Everything binaries and review licenses. Never expose credentials to untrusted pull requests. Use only synthetic fixtures in public CI. No paid larger runners or paid storage features required for this design.

Keep CI downloads short-lived, for example seven days. Use tagged GitHub Releases for public beta downloads so the recipient can get the EXE without navigating workflow logs. Limit write permissions to the release job. Attach Declutter.exe, SHA256SUMS.txt, third-party notices and release notes. Verify a clean download. Retain source and version-specific license notices. Check current GitHub terms before changing repository visibility.

- [Runner specifications and public pricing](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)
- [Actions limits](https://docs.github.com/en/actions/reference/limits)
- [Workflow downloads](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
- [Release limits](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

## Prototype checks

From the project root run `node tests/model.cjs` and `node tests/flow.cjs` with Node 26. The second uses a stub document and checks generated markup and events, without rendering CSS.

Manual check at 390 × 844 and 1440 × 900 in a current browser. Follow README using Tab, Space and Return. Confirm visible focus, readable paths, no horizontal clipping, Persian mirroring and both themes. In Downloads Smart select one duplicate and verify the second locks. Protect the selection and expect 0 MB. Check cancellation, partial C: coverage and the counts-only CSV.

After editing prototype JS or CSS, run `node prototype/build.cjs` before testing. The flow test checks the embedded script hash, source freshness and startup markup.

## Native packaging probe

On Mac run `clang++ -std=c++17 -Wall -Wextra -Werror tests/fixture.cpp -o /tmp/declutter-fixture && /tmp/declutter-fixture`. This checks only portable matching and completion logic.

On Windows use the compile and link steps from the workflow in an x64 MSVC command prompt. Run `fixture-test.exe` and `python tests/probe.py Declutter.exe` from the project root. Python is a test dependency only. Run the harness only against the trusted probe build.

Each case has a fresh working directory. Expected exit codes are 0 for a three-byte sample, 1 for a missing root, 2 for wrong size, a directory masquerading as the sample or a nested-only match, and 4 for a file in place of the root. Code 3 means incomplete enumeration. Each process has a 15-second timeout. The harness compares names and file contents before and after. It cannot detect transient writes or metadata-only changes. Timing includes process startup. The job summary records size and SHA-256 after success.

## Phase 2 scanner comparison

Run the Windows packaging probe on a disposable GitHub-hosted windows-2022 runner. The native scanner and SDK test binary are separate from the packaging probe. tests/vendor.py extracts limited members of two hash-pinned vendor downloads in CI only. Everything 1.4.1.1032 x64 matches the [published digest](https://www.voidtools.com/Everything-1.4.1.1032.sha256). The [SDK](https://www.voidtools.com/Everything-SDK.zip) pin is a locally measured SHA-256 of the vendor archive. Reject changes pending review. Preserve vendor notices from the SDK header and [Everything license](https://www.voidtools.com/License.txt) before redistribution.

tests/scanners.py checks all 1,004 expected relative paths, logical sizes and lock flags, including Unicode, alongside eight excluded entries. It compares both engines with an independent expected map and checks the fixture manifest. Paths stay in subprocess pipes. Only aggregate counters are included in notices. The IPC case requires actual Everything results. The native cases cover a separate build without the SDK, absent IPC and an unexpected process owner. A separate native boundary test creates a junction to synthetic out-of-scope data and denies directory listing on a temporary fixture. It expects partial results with ERROR_ACCESS_DENIED, then removes the temporary deny rule.

Timings cover the scan within the process, excluding server startup/indexing and report output. Peak working set excludes the Everything process. Do not generalize single-run measurements to full disks. On Mac run `clang++ -std=c++17 -Wall -Wextra -Werror tests/policy.cpp -o /tmp/declutter-policy && /tmp/declutter-policy`.

## Integrated read-only preview

The read-only-preview workflow builds a separate native Win32 executable with the shared Windows index. tests/analysis.py creates synthetic same-prefix/different-tail files, an exact pair spanning multiple buffers, an old file, locked zero-byte file and a folder containing only an excluded entry. tests/analysis.cpp checks metadata-only reads, leap-year boundaries, group integrity, selection, masked CSV and cancellation. CI also exercises the hidden native window on a temporary folder, then checks selection, mode, language, theme and lock state. Window creation and state tests do not establish visual accessibility, clipboard behavior or desktop compatibility.

Use PREVIEW.md for manual review. Verify both themes, Persian layout, keyboard, scaling, busy cancel/pause, Shell folder selection and clipboard privacy on disposable Windows 10 and 11 desktops. Keep the portable SDK test tools separate from the preview download. Never attach local reports.

Run `node tests/cleanup.cjs` with the prototype checks. Verify locked categories reject even confirmed requests, rule changes prune selections, and re-enabling review does not restore old picks. The flow test exercises cancellation, cross-browser totals, Advanced developer categories and removal from the simulation.

## Dashboard checks

Run `clang++ -std=c++17 -Wall -Wextra -Werror tests/categories.cpp -o /tmp/declutter-categories && /tmp/declutter-categories` on macOS. Check empty selections, confirmation requirements, invalid indices and rule changes across browsers. The Windows workflow also builds this test with MSVC.

The hidden-window test navigates all six pages, checks sample selection and locking, sorts synthetic applications and returns to a locked scan result. On a disposable desktop verify that Applications starts empty, loads only on request and refreshes without launching an uninstaller. Check missing sizes, Persian labels, keyboard focus and available drive space and live scan activity. Never publish the real list.

The Windows analysis test validates the runner’s drive root without enumerating that drive. It checks synthetic app paths at the root and in a subfolder, eligible siblings and system exclusions, then tests counters and duplicate reads on the disposable tree. On a disposable desktop, select both the system drive and a fixed NTFS data drive with Declutter.exe at its root. Check Quick activity, cancellation, skip counts and sibling results. Confirm that neither the executable nor protected locations appear. Whole-drive timing and coverage require desktop validation.

## Product engine and dashboard

Run `node prototype/build.cjs --desktop /tmp/desktop.html` and `node tests/desktop.cjs /tmp/desktop.html`. CI builds that resource into the Windows executable with the pinned WebView2 loader and packages its notices. The desktop bridge test checks commands, escaping, units, sample labels and RTL. The Windows --web-test uses a disposable fixture and expects two result checkboxes in the real WebView. The --ui-test still exercises the fallback.

tests/engine.cpp goes through analyze with automatic selection. tests/scanners.py requires Windows traversal without IPC and actual Everything results with the verified isolated process. The existing SDK benchmark is separate. Its timings are not product speed claims. On desktop check Auto with a compatible running instance, repeat with Windows selected, compare omitted locations and verify that closing Declutter leaves Everything alone.

Run `node tests/storage.cjs` for aggregate sizes, missing allocations, modification dates, type grouping, ordering and proportional map geometry. The desktop bridge test streams two batches, then sorts, expands, selects a nested tile and navigates via double-click and breadcrumb. The Windows WebView fixture requires two selectable suggestions alongside an ordinary file. Check scroll retention, narrow widths, large trees, high DPI and both languages manually.

The dense map fixture checks 30 extension colors, grouped byte totals, full paths and preservation of a selected leaf. On desktop drag both dividers, hover a type to highlight it, and check that changing focus does not check a file. Confirm the directory table and type list remain readable at laptop width.

## Design review
Run `node prototype/build.cjs`, then `node tests/storage.cjs`. The browser-only fixture has 9,238 files, zero review IDs and no scanned locations. For layout tests use `npm ci --prefix tests/visual --ignore-scripts` then `node tests/visual/check.cjs` from the root with Chrome on Mac or Edge on Windows. The test opens the generated file offline. It checks layout order, stacking, row sizes, page overflow, language, theme, file count, hover, switching, ranking and navigation. It records 18 PNGs at 1440×900, 880×650 and 390×844 with scale factors 1, 1.5 and 2. These are structural regression checks and screenshots for review, not pixel diffs or proof of desktop DPI compatibility.

The flow and desktop bridge fixtures check Atlas map placement. The browser test also returns from comparison mode to run a sample scan, switch to Roomy, operate the divider by keyboard and check for unintended selections.

## Windows dashboard walkthrough
The Windows job runs tests/visual/windows.cjs against a temporary copy of the packaged executable. Only this runner process receives the loopback WebView2 debugging argument. The normal app does not enable debugging. Review the Declutter-Windows-tabs artifact for both languages, the protection prompt and the sample preview. Screenshots precede registry enumeration. No user drive or application list should be captured. The separate --web-test uses generated files for a live scan.

For a local static contact sheet, create visual-results, run `node prototype/build.cjs --desktop visual-results/desktop.html` and `node tests/visual/gallery.cjs visual-results/desktop.html`. Open visual-results/local/ltr.html and rtl.html. These snapshots render synthetic bridge states without a scanner. Check the Windows file picker, actual display scaling, screen reader, large scans, cancellation and native fallback separately.

The packaged walkthrough captures all eight tabs in English and Persian for each of two configurations, Simple light at 880×650 and Advanced dark at 1120×730. The original en and fa filenames remain available for comparisons. The additional fa-light and en-dark sets check the other language at each size. The confirmation and sample selection captures bring the expected total to 34. Screenshots are full-page, so inspect the first viewport separately for below-the-fold actions. These paired configurations do not exercise every independent combination of mode, theme and size.

## Portable state and exports

Run the C++17 tests in tests/preferences.cpp and tests/reports.cpp. The reports test emits a synthetic ZIP on stdout, so redirect it to a temporary file. The Windows analysis fixture checks a settings round trip and history clearing, then verifies that writing to an existing name or alternate stream is refused. Python independently checks the ZIP and compares the input tree. Test the native Save dialog separately on desktop. Use a fresh folder, cancel once, then save each format under a new name and inspect it for personal data.

Run tests/cache.cpp with C++17 for opt-in, identity, bounded format and corruption checks. The Windows analysis fixture also saves and reopens the cache, checks lower bytes read on the second Smart scan, requires at least two full copies read for comparison and verifies that clearing preserves preferences.

## Large results and accessibility

Run from the repository root with Chrome on Mac or Edge on Windows. Browser checks use the generated desktop dashboard, a synthetic bridge and test-only dependencies. The packaged WebView2 walkthrough separately checks the actual Windows executable.

```sh
npm ci --prefix tests/visual --ignore-scripts
node prototype/build.cjs
node prototype/build.cjs --desktop visual-results/next.html
node tests/large-tree.cjs
node tests/scale.cjs visual-results/next.html
node tests/visual/large-results.cjs visual-results/next.html
node tests/visual/accessibility.cjs visual-results/next.html
node tests/visual/top-nav.cjs visual-results/next.html
node tests/visual/check.cjs
```

Create the local visual-results directory first if absent. The million-file Node test checks aggregate bytes, selected tile visibility and a 1 GiB process peak ceiling. The browser drives 100,000 entries through the dashboard, including a single very large duplicate group. It measures synthetic batch construction, script and layout. It excludes Windows enumeration, IPC and display painting. The separate 10,000-row script test enforces the 60-item page limit per folder or duplicate set.

On hosted Windows, tests/scale.py creates a disposable NTFS tree with 12,000 eight-byte files and an excluded file. It checks the manifest before and after, one exact pair, last-copy protection, metadata-only Quick, byte verification with and without cached fingerprints, and cancellation while paused. The reported process peak is cumulative. The 60-second per-pass and 256 MiB ceilings catch serious regressions. Neither is a speed target. Fixture creation warms the filesystem. Everything IPC has its own 1,004-file comparison.

The browser audit runs axe-core WCAG 2.0/2.1 A and AA rules on eight tabs, results and guided review in English light and Persian dark. It checks map bypass, arrow keys, keyboard resizing, focus, forced colors and narrow reflow. The navigation test verifies 90 combinations of screen, width and language. Automated rules cannot establish full accessibility.

On disposable Windows 10 and 11 desktops, test real 200% zoom, display scaling, high contrast and Narrator or NVDA with keyboard only. Verify the active top tab, scan progress, divider values, map bypass, table pages, selection and final-copy protection. Repeat first and warm scans on large synthetic SSD and HDD trees. Record file mix, actual engine, elapsed time, peak memory including WebView2, UI response, skipped counts and errors. Keep personal paths and exports private.
