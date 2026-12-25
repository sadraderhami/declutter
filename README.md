# Declutter

A planned portable Windows utility for finding large, old, duplicate and empty files. Start with a drive or folder you choose, review one suggestion at a time and see what a cleanup would change.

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
