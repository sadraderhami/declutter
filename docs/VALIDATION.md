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
