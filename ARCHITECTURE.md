# Architecture and reuse

## Chosen direction

Use a replaceable scan engine. Everything is primary. A Windows API enumerator handles missing permission, unsupported volumes, unavailable index or failed integration. UFFS was researched and deferred. Do not ship two fast engines. File Explorer is only used on request to show a file location.

Proposed flow

1. Normalize requested roots, remove duplicate scope and apply protection rules.
2. Start a scan session with capabilities, cancellation, progress and structured per-root errors. Stream batches to a shared index. Each record needs volume identity, file ID when available, parent or path, logical and allocated bytes where available, modification and creation times, attributes, provenance and coverage.
3. Derive categories, folder totals and duplicate candidates from that index. Load details on demand. Avoid a second whole-drive enumeration. Aggregate full folder sizes bottom-up.
4. Feed the same results into both modes, the treemap, reports and dry run. A separate policy layer owns eligibility. An analysis engine never deletes files.

## Everything integration

- [Official downloads](https://www.voidtools.com/downloads/) • [SDK](https://www.voidtools.com/support/everything/sdk/) • [License](https://www.voidtools.com/License.txt)
- The SDK talks to an Everything process over IPC. It is not a standalone indexing engine. Prefer a compatible running instance if scope and privacy allow. Otherwise plan to bundle a pinned, verified portable x64 release and required interface components inside the single distribution file. Check exact license texts and published digests for every shipped version. Retain notices. Do not download dependencies on the recipient's machine.
- Use isolated, versioned, user-controlled working files, verify extracted binaries before launch and avoid modifying any existing Everything configuration. Only close a process owned by this session. Do not install services. If elevation is needed for NTFS indexing, explain it and allow decline. Keep the UI and file actions at normal privilege.
- Request only scoped results and necessary metadata in pages. Recheck actual paths against scope and protections. Existing indexes may already contain excluded metadata. A new instance may index more than the requested roots. If strict exclusions or scope cannot be honored, use the pruned Windows traversal instead. Avoid exporting raw index data to logs.
- Track stale or incomplete results explicitly. Cached data can accelerate display but cannot authorize a destructive action. Refresh changed records or invalidate the relevant cache. USN journal support is optional and needs full rescan on journal gaps.
- [Windows enumeration](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-findfirstfileexw) uses supported filesystem calls, conservative link handling and bounded concurrency. Do not read raw disk sectors or change permissions.

## Duplicate engine

Evaluate the [Czkawka core](https://github.com/qarmin/czkawka) MIT components first, with pinned version and dependency review. Avoid bundling its entire GUI, media stack or unrelated detectors. Investigate passing candidates without rescanning. Document any alternative and why it was necessary. Group by size, distinguish hard links, filter with partial hashes, then stream full hashes and verify identical bytes. Reject changed, unreadable or uncertain matches. Cache fingerprints with identity and change metadata. Test additional NTFS data streams before permitting any later removal.

## Implementation choices still open

Prefer native Windows controls. C# with WPF on an existing compatible .NET Framework and a Rust helper for Czkawka was discussed. Verify actual Windows baselines, packaging and size before committing. Do not require the recipient to install a runtime. SQLite is a candidate for local state. Keep transient UI data out of durable logs. On a read-only portable folder, explain the issue and offer an in-memory session with no history-dependent operations. Version schemas, back up before migrations and validate offline upgrades.

BleachBit, Winapp2, WizTree and third-party MCP servers were research leads. No dependency on them was approved. Review any imported rule and license first. No cloud backend or LLM required. Previous timing, package size and RAM figures were estimates, never acceptance evidence.

## Phase 2 scanner experiment

The console harness in windows/scanner.cpp accepts only --fixture and uses a trusted synthetic root beneath its working directory. It is separate from Declutter.exe. CI compiles a standalone Win32 variant and a second SDK-linked variant. The latter accepts a test process ID, checks the IPC window owner, 1.4 build and database availability, and requests file paths in pages of 32. Invalid pages, missing readiness marker or failed validation discard the candidate set before Windows traversal. The harness bounds execution with a subprocess timeout. The CI process owns only its own temporary Everything instance. No service installation or elevation is requested.

Both paths apply the same component, extension and folder rules. Full exclusions prune Windows traversal and filter index results before opening handles. The synthetic Everything index itself includes excluded names to exercise filtering. Handles request metadata only. Reparse points, offline/recall entries, system files and multi-link files are conservatively skipped. The report records a first Windows error and counts. An excluded directory counts once in traversal, whereas IPC counts excluded file candidates.

These assumptions prohibit exposing this harness as a general-purpose scan. The fixture policy uses ASCII folding, illustrative protected names, a trusted working directory and a static tree. It cannot prove index freshness, resolve all aliases or prevent concurrent parent replacement. Before product wiring, implement handle-based identity and ancestry checks, dynamic protected-root discovery, strict pre-index exclusions, production timeouts, a verified optional SDK loader and coverage reporting. A missing SDK DLL cannot start the SDK-linked test executable. The separate native binary proves independent enumeration only. No Windows binaries are distributed here.

## Integrated engineering preview

The Windows harness and UI now share index.h. The original SDK harness remains isolated. Product scans use the independent read-only IPC path below or Windows enumeration. The picker accepts fixed NTFS drive roots and folders with conventional hard disk device paths. The executable exclusion is relative to the selected scope. The containing drive remains eligible. Native directory traversal verifies parent handles once per directory. Parents are opened without delete sharing, checked for reparse attributes and compared with normalized final paths. This reduces risk on a static test tree but does not cover arbitrary concurrent changes, all aliases or custom sync providers.

analysis.h derives flags once per relative path, records identity and modification time, groups nonempty sizes, filters on the first 4 KiB and full SHA-256 via Windows CNG, then compares bytes using independent handles and rechecks metadata. The Czkawka core README describes a Rust scanning library. This experiment uses the existing C++ index and guarded handles to avoid a second traversal and Rust packaging until candidate injection and dependency review are resolved. It does not claim equivalence or bundle Czkawka.

app.cpp uses the Win32 message loop, one worker and cooperative pause/cancel. A scan produces an in-memory review. Simple and Advanced share selections, transient locks and a numeric clipboard report. In the native fallback, the last ten aggregate summaries are session-only. The dashboard has additional portable storage and reporting features described below.

## Embedded dashboard and scanner selection

Windows embeds a generated HTML resource using the prototype styles, navigation, theme, language and sample review components. desktop.js replaces the mock scan workflow. Only the native picker sets scope. Messages select commands and result indices, never arbitrary paths. The worker stays in C++. Paged data goes to the local page as JSON. External navigation is blocked. The WebView2 loader is statically linked and the existing runtime uses DeclutterData. The native window remains available when the runtime or local profile cannot start.

Auto tries an existing verified Everything process via the Unicode IPC protocol. The executable digest comes from the pinned x64 archive. No SDK DLL is needed. Query only files under the chosen path in batches of 1,024. Validate reply bounds and counts, scope and protections, then recheck parent handles and file metadata locally. Skip inaccessible parents. Discard failed queries before Windows traversal. The index may omit files even when counts stay stable. Explicit Windows mode traverses directories and detects empty folders. Neither engine authorizes changes.

The analysis worker retains storage metadata separately from suggestion IDs. Both engines query FileStandardInfo on the existing metadata handle. The WebView requests successive batches of 2,048 records. storage.js aggregates the tree once per scan, caches child order, limits rendered siblings and partitions positive logical sizes into rectangles. Highlighting and drilling are local to the page. Only suggestion IDs reach the native review controls. The native fallback retains the compact suggestion list.

## Current portable preview

The dashboard stores validated numeric preferences and ten aggregate summaries in DeclutterData. A separate optional fingerprint cache uses volume and file IDs, size, creation, modification and change times and byte length. Smart always reopens candidates and performs the final byte comparison. The native fallback remains session-only. Export dialogs accept only new files. A dedicated size check inspects fixed cache locations under Local AppData on request. It returns counts and logical bytes, with no file paths or selections crossing into the web dashboard. Generic scanning continues to exclude browser profiles.
