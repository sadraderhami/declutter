# Product specification

## Confirmed user decisions

| Area | Behavior |
|---|---|
| Identity | Declutter. Minimal broom icon, restrained Windows 11 styling, usable on Windows 10. CleanLens was a discarded working name. |
| Distribution | Public open-source GitHub project. One portable unsigned x64 executable for Windows 10 and 11. Prefer under 20 MB. Include SHA-256 checksum. No separate runtime setup, terminal commands or required internet. |
| Defaults | English, Persian selectable with RTL layout. Follow system theme, support light and dark overrides. Short skippable first-run tour of scanning, reviewing and eventual recovery. |
| Audience | Ordinary Windows users. Start in Simple mode. Switching modes retains current scope, scan and selections. |
| Scope | Let the user choose drives or folders before each scan. Show exclusions, unavailable paths and partial results. |
| Review | Step-by-step suggestions with Review, Skip and Never suggest again. Show reason, file name, path, size, timestamps, properties, copy path and open containing folder. No embedded media previews. |
| Age | Adjustable bands at 3 months, 6 months, 1 year, 2 years and 5 years. Use last modification, state the reference date. Age alone does not prove disuse. |
| Duplicates | Exact content only. Show all paths together. Manual checkboxes, initially clear. Never let the user select every independent copy. |
| Simulation | Simple mode automatically previews effects before a future cleanup. Advanced mode adds standalone Dry Run and export. The read-only beta ends at simulation. |
| Data | Store preferences, clearable scan cache, history and local logs in DeclutterData beside the executable. No silent fallback to another storage location. |
| Performance | Eco, Balanced and Performance presets. Default Balanced. Allow pause, resume and cancel. Advanced resource controls. Include scan benchmark. |
| Reporting | HTML and CSV scan reports with path masking. Separate ZIP diagnostics. No automatic uploads. |
| Updates | Replace the executable offline. Preserve user data. Maintain CHANGELOG.md and an in-app What's New view. |
| Future cleanup | Recycle Bin with confirmation and History/Undo. Separate permanent removal of verified Declutter items only, with an explicit irreversible warning. See SAFETY.md. |

## Applications

The first beta includes a read-only installed application inventory with reported sizes and reliable last-use dates where available. Show unknown when evidence is missing. Keep program directories excluded from ordinary cleanup. Later uninstall work should use official uninstallers and protect critical components. Review potential leftovers separately.

## Screen behavior

Simple mode shows storage overview, scope picker, scan progress, one recommendation at a time, review, preview, history and essential settings. Explain why an item was flagged and what the user can do. Skip changes no files. Empty states should say whether nothing matched or the scan was incomplete.

Advanced adds custom scans, filters, sorting, drill-down treemap, duplicate details, developer cleanup candidates, protection rules, performance controls, benchmarks, reports and diagnostics. Keep the simple review flow available.

Protected Items has Add folder, Add file, Add extension, protection level and Remove. Offer the same actions on results. Full protection excludes content and results. Delete protection allows analysis with a lock and disabled selection. Keep Never suggest again separate from safety protections.

## Scan coverage and sequencing

The original feature inventory is broader than the first beta. Implement the core first. Do not advertise unsupported categories.

- Quick — metadata for large, old, zero-byte files, truly empty folders, old downloads, installer and archive candidates, screenshots and recognized temporary/cache paths.
- Smart — Quick plus verified exact duplicates. Include developer candidates only in Advanced mode. Examples include node_modules, .venv, __pycache__, build, dist and package caches. Explain rebuild cost.
- Deep — potential later checks for extracted archive overlap and broken shortcuts. Never extract, execute, follow network targets or assume a matching folder proves redundancy. Storage changes over time and Downloads organization were ideas, not committed beta features. Do not infer application usage from installation dates.
- No similar-image detection, neural networks, Space Goal, automatic selection or Smart Score. The user allowed a small local logistic regression for later ordering only. Start with a predictable category order. Use explicit decisions, never treat a skipped item as consent or a deletion label.

## Resource and reporting details

Eco uses low priority and one analysis worker. Balanced starts around half the logical processors, capped to avoid excessive I/O. Performance adapts to disk and CPU. These are proposed tuning defaults. Measure actual throughput. Provide optional battery-aware behavior. Report engine, scanned, skipped and failed counts, elapsed time, files per second, peak memory and bytes read where measurable. Avoid counting overlapping categories twice. Separate logical size, estimated recoverable bytes and measured free-space change. Empty files rarely yield meaningful space.

## Cleanup category design

Keep browser profiles outside generic file scans. Provide separate manual category review for browser cache, cookies, browsing and download history and site storage. Protect passwords, bookmarks, extensions and raw profiles. Offer temporary-file review and Advanced developer cache review with rebuild costs. Never preselect results.

Prototype defaults for review: sensitive browsing categories and developer caches are locked. Browser caches and inactive temporary files allow manual selection. Confirm reductions in protection, clear disallowed selections immediately and require a separate acknowledgment for sensitive categories. Category controls cannot override system safeguards. Production detection and persistent preferences remain open.
