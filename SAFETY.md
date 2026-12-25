# Safety and privacy

## Read-only beta

Do not include any backend capable of moving, deleting, restoring, purging or rewriting scanned items. Keep real cleanup actions absent. Label simulation clearly. App data and explicit exports are the only intended application writes. Never use real personal files as destructive test fixtures. Treat file names, metadata, archives, system errors and logs as untrusted input. Do not run scanned files.

## Protection rules

- Exclude sensitive system and program directories, boot and recovery data, browser profiles, cloud sync roots, online-only placeholders, Recycle Bin, the running executable and DeclutterData by default. A drive containing the app may still be scanned. Include Windows, both Program Files directories and ProgramData. Avoid opening cloud files that could trigger downloads. Do not treat all of AppData as junk.
- Normalize paths using Windows semantics and directory boundaries. Protect identities across aliases, short names, case variants and hard links. Never follow junctions or reparse points blindly. Incomplete access never proves a folder empty. Unknown safety state means skip.
- Full protection means prune traversal, no content reads, no retained results. Delete protection allows analysis and locks the row. Apply to scope, index, results, simulation and every future action. Recompute affected groups after a rule edit. Restrict permanent system safeguards separately from editable rules.
- Count unique physical files for duplicate savings. Hard links share content and may free no blocks. Preserve an independent verified copy. Overlapping categories and selected ancestors must not duplicate totals.

## Simulation and later releases

Preview category, count, logical bytes, estimated savings, exclusions, eligibility and reasons for blocked actions. Explain that a later action can fail even if preview succeeds. Do not display a simulated result as disk space already freed.

Future write-enabled releases require separate validation in a disposable Windows environment. After explicit selection and confirmation, reopen and recheck identity, location, current rules, content, links, access and surviving duplicates. Skip changed or locked files. Abort uncertain cases, including unsupported recycle behavior. Use supported Windows Shell recycling. Never fall back to direct deletion. Keep a local operation journal with per-item status and enough verified identity to reconcile interruptions.

Undo may restore only matching items still present. Never overwrite a newer file at the original path. Explain conflicts and unavailable items. A later, separately confirmed purge must be limited to recycled items proven to belong to Declutter. Never empty the entire bin. If item identity or selective purge cannot be guaranteed, disable the operation. Purge ends Undo for those items.

## Diagnostics Center

Collect useful local technical evidence with bounded rotation. Record version, OS build, architecture, CPU/RAM, relevant settings, event time, session and operation IDs, engine, coverage, timings, resource counters, action outcomes, error codes, sanitized exceptions, stack traces, recovery status and crash context where available. Include UI state transitions without keystrokes. Never log contents, credentials, tokens, browsing history or raw process environments.

Support a user-triggered diagnostic ZIP with summary.txt, system.json, settings.json and application, scanner, engine, performance, errors, cleanup, recovery and crash records when applicable. Include status for unavailable data. No automatic upload.

- Standard export by default. Replace names, user identifiers and paths with consistent per-export aliases. Check error messages, stack traces and nested fields too.
- Detailed export only after explaining and confirming inclusion of relevant real paths and names. Allow review before sharing. Do not weaken secret and content filtering.
- Keep identifiable history local. Logs and reports never belong in public issues or CI artifacts. Use synthetic reproductions. Escape HTML and neutralize spreadsheet formulas in CSV. Make path hiding available for scan reports too.
