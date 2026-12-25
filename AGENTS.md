# Declutter • Codex handoff

The planning conversation is complete. This folder contains the starting specification. At handoff there is no app code, executable, CI run, published repository or verified Windows build. Check the actual working tree, git status and CHANGELOG.md for later progress before making changes. Preserve existing work.

## Start here

Read SPECIFICATION.md, SAFETY.md, ARCHITECTURE.md, ROADMAP.md and TESTING.md before implementation. README.md is public facing. Update CHANGELOG.md and the roadmap after meaningful work. If these files change, preserve the distinction between confirmed decisions and proposed defaults. Later user instructions take precedence.

The owner develops on a Mac with VS Code and Codex. The recipient is an ordinary Windows user. Work autonomously with short progress reports and incremental tests. Do not repeat settled questions. User chose public GitHub, a read-only first beta and autonomous progress (3A, 4A, 5B). Prototype first and incremental testing were recommendations (1A, 2A). Use them as working defaults, with no mandatory approval pause. Avoid paid services. No GitHub owner, remote URL or license attribution has been provided. Check for an existing remote and appropriate account before publishing. Never publish personal logs, diagnostic exports or real file lists.

## First coding session

When asked to start, build a Mac-reviewable, interactive mock with synthetic fixtures. Demonstrate scanning a chosen location, reviewing an exact duplicate group, protecting an item, preserving selection across modes, and simulating cleanup. Include English, RTL Persian, dark and light themes. Label sample data. Run and document tests. Then proceed through ROADMAP.md as authorized. The mock is distinct from the portable Windows deliverable.

## Nonnegotiable boundaries

- First beta is read-only for scanned locations. No actual cleanup, restore, permanent removal or silent permission escalation. Keep mutating backends out of this build. App-owned local state and user-requested exports are allowed.
- One unsigned portable Declutter.exe for Windows 10 and 11 x64. English default. Prefer under 20 MB. Offline, no end-user install, account, API key, telemetry or automatic updates.
- Everything is the primary scanner behind an independent interface. Windows enumeration is the fallback. Report actual engine and coverage. Never silently pass off a fallback or prototype as tested Everything integration.
- Manual selection only. No prechecked results. A later release must preserve at least one verified copy per duplicate group. Read SAFETY.md first.
- No neural network, similar-image scanning, Space Goal or Smart Score. Local logistic regression may reorder suggestions later. It must never control deletion.
- Record actual test evidence, skipped tests and limitations. Never infer Windows compatibility from a Mac mock, parsing or a Windows Server CI pass alone.
