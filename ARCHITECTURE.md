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
