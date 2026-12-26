# Read-only preview implementation plan

Use the existing C++17 scan engine, portable data directory and offline WebView2 interface. Follow SAFETY.md and SPECIFICATION.md. No writes to scanned entries, automatic checks, or stored paths.

1. Extend tests/policy.cpp and tests/analysis.cpp with reserved device names, alternate browser profile folders and denied scopes. Verify skip counts and eligible siblings. Apply the shared rules before both engines open candidates.
2. Test the preferences and aggregate history format independently of Windows. Reject malformed input, cap history at ten, and save under DeclutterData. Restore display preferences on launch and exercise reset and history behavior via tests/desktop.cjs and the packaged Windows workflow.
3. Exercise scan priority, throughput and bytes read on synthetic fixtures. Give users explicit masked report controls. Keep real scans and fictional cleanup categories separate.
4. Run portable suites and the Windows jobs. Verify the resulting archive against its workflow digest and check the executable against SHA256SUMS.txt. Record gaps before release.
