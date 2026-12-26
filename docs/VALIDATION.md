# Performance and accessibility checkpoint

Resume with “Continue from docs/VALIDATION.md”. Read AGENTS.md and the project specifications first. Run `git status -sb`, inspect any changes and the latest commit, and check the [Windows runs](https://github.com/sadraderhami/declutter/actions). Preserve unfinished work. Keep measurements synthetic and reports free of personal paths. This is a read-only preview.

## Starting point

Main and origin/main matched b8ccce1. [Windows Server baseline](https://github.com/sadraderhami/declutter/actions/runs/52014964283) passed. No physical Windows desktop or large-drive measurements have been established.

## Work queue

1. Reproduce large result sets, measure the baseline and protect correctness with regression tests.
2. Improve measured bottlenecks. Exercise native scanning on disposable Windows CI fixtures and validate the dashboard separately.
3. Test keyboard operation, accessible names, contrast, zoom, English and Persian. Fix failures and rerun tests.
4. Update TESTING.md, ROADMAP.md and CHANGELOG.md. Verify CI and the Windows artifact against the final code commit.

For local checks run `node prototype/build.cjs`, `node prototype/build.cjs --desktop visual-results/next.html`, `node tests/storage.cjs`, `node tests/desktop.cjs visual-results/next.html` and `node tests/visual/check.cjs`. Install test dependencies with `npm ci --prefix tests/visual --ignore-scripts` if needed.

Keep physical cold and warm drive tests, Windows 10 and 11 DPI, Narrator and NVDA checks open until directly observed. Never substitute a hosted Windows Server result for these checks.

## Native benchmark added

The Windows workflow now compiles tests/scale.cpp and runs tests/scale.py. Verify its notices for Quick, Smart and Repeat, including bytes read, errors and peak working set. The fixture has 12,000 eligible files, one excluded file and one duplicate pair. Timings exclude test data creation. Next, reproduce expensive table and guided review rendering and run accessibility audits.

## UI scale checkpoint

On this Mac, `node tests/large-tree.cjs` built one million synthetic records in 538 ms with 473 MiB peak RSS. Repeat map calculations fell from 122–133 ms to 2–6 ms by retaining per-folder totals. First map was 139 ms. `node tests/scale.cjs visual-results/next.html` reproduced 10,000 rows and 10,000 checkboxes, now 40 rows on the last page and 60 checkboxes. This measures script work without browser painting. Existing model, cleanup, flow, storage, desktop, guided and Chrome layout checks passed.

[Windows baseline](https://github.com/sadraderhami/declutter/actions/runs/52016654147) recorded Quick 210 ms, Smart 2,335 ms, Repeat 2,186 ms. Peak 13,537,280 bytes across the three passes. Next, check repeated directory verification costs and fix missing aria-valuenow on both dividers. The offline accessibility test uses a pinned test-only axe-core dependency.

## Native optimization under test

Adjacent sibling fingerprints reuse held directory handles with per-file ancestor attribute checks. Each file still gets independent path, identity and metadata checks. Final byte comparison opens fresh chains. Check Windows CI for handle replacement, failed pins, scanner safeguards and timing. Next, run the accessibility checks and document final results.

## Additional requested fix

All app navigation must stay at the top across pages and sizes. The ui_designer agent owns the navigation CSS and packaged navigation checks. Verify across all eight tabs in English and Persian before signing off. Rebuild the generated prototype after merging the changes.

## Current checkpoint

[Windows run 52017014754](https://github.com/sadraderhami/declutter/actions/runs/52017014754) passed after the native change. On the same synthetic workload, Quick took 299 ms, Smart 1,237 ms and Repeat 1,067 ms with a cumulative peak of 13,410,304 bytes and zero errors. The repeat reused 12,000 fingerprints and read 16 bytes to verify the duplicate pair. The two runs used separate hosts. Quick varied and Smart improved in these observations.

The Mac rerun passed six portable C++ tests, the report ZIP check, JavaScript suites, 18 layout cases, 90 top-bar cases and automated keyboard and accessibility checks. In Chrome the synthetic 100,000-entry load was 198 ms and the five measured interactions took 5–33 ms. This excludes native transfer and painting. No personal drive was scanned.

Resume by checking the latest main workflow for both jobs, including the packaged WebView2 and Win32 top bar tests. Use the matching Declutter-Windows-x64-preview artifact and verify SHA256SUMS.txt. Remaining manual checks are listed in TESTING.md. The executable is an unsigned read-only engineering preview.
