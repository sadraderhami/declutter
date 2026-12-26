# Declutter

A portable Windows engineering preview for finding large, old, duplicate and empty files. Start with a drive or folder you choose, review one suggestion at a time and see what a cleanup would change.

**Status — read-only engineering preview.** See [Windows preview](PREVIEW.md) for the seven-day Actions artifact and its limits. No executable is committed. The first planned beta is read-only. The project targets Windows 10 and 11 x64 with English and Persian interfaces.

## Working on the project

Open the extracted Declutter folder itself in VS Code. Start a new Codex session at this root. The project instructions are in [AGENTS.md](AGENTS.md).

| Document | Contents |
|---|---|
| [Product specification](SPECIFICATION.md) | Confirmed decisions, exclusions and interaction details |
| [Architecture](ARCHITECTURE.md) | Engine selection, integration and portable storage |
| [Safety](SAFETY.md) | File protection, diagnostics and future cleanup rules |
| [Roadmap](ROADMAP.md) | Upcoming milestones and release gates |
| [Testing](TESTING.md) | Local checks, Windows automation and acceptance tests |
| [Changelog](CHANGELOG.md) | Changes actually delivered |

The planned distribution channel is public GitHub Releases. Use manual offline updates. The author proposed MIT for original code. Confirm copyright attribution and license before publication. Third-party components retain their own terms. This documentation package contains no third-party binaries.

## Try the prototype on a Mac

Double-click [index.html](prototype/index.html) in Finder. The page is self-contained. Open in a browser, outside Quick Look or editor previews. Use a current Safari or Chrome. No install or server is needed.

Choose Smart on C:, start the scan and choose Review. Select a copy and open Properties & protection on another. Switch to Advanced and check Dry run. Change the theme under Settings or switch to فارسی at the top. Reloading resets the session.

All paths, sizes, duplicate matches and coverage are fictional. No device scan occurs. The only file output is an optional sample CSV in Advanced diagnostics.

In the redesigned Mac prototype, open **Protection rules** to inspect built-in exclusions, your session rules and skipped locations. Finish a sample C: scan to see a denied location. The Windows dashboard shows built-in exclusions and sample rules. Real folder scans show aggregate skip counts and individual result locks.

Try **Browser cleanup** for separate Chrome, Edge, Firefox and Brave samples. In **Protection rules → Categories**, choose Exclude, Lock selection or Allow review. **Temporary files** includes developer caches in Advanced mode. Selections share a single simulated preview. Reload to reset. No browser profile or real cache is accessed.

## Windows dashboard

The executable displays the shared HTML dashboard with the existing WebView2 runtime and keeps a native fallback. Auto tries a running verified Everything 1.4.1.1032 x64 index. Select Windows for a full directory walk including empty folders. On Windows, choose **Drive or folder** to scan a fixed local NTFS drive or folder. Start with Quick. Known protected locations are skipped. Open **Applications → List installed apps** for a read-only list of desktop registrations. Sizes are estimates. There is no uninstall action. Browser and temporary file tabs offer a separate on-demand metadata size check alongside fictional simulations. Advanced results can save masked reports and aggregate diagnostics. Enable the optional fingerprint cache in Settings for repeat Smart scans. See [the walkthrough](PREVIEW.md).

After a scan, the Mac sample and Windows WebView2 dashboard share a size-sorted folder explorer, extension colors and a linked storage map. Double-click a folder to explore it. Use the checkboxes to mark suggestions for simulation.

For the Mac design comparison, open **Compare three storage layouts** on the overview. See [Design guide](DESIGN.md). The standalone HTML works offline. Atlas is the default scan layout in the prototype and Windows WebView2 dashboard. The comparison switch is browser-only.
