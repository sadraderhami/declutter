# Declutter • Windows x64 engineering preview

This unsigned experimental build is for fixed local NTFS drives and folders. Windows 10 and 11 desktop verification is pending. The checksum checks downloaded bytes and does not authenticate the publisher. No installation, service, administrator privileges or network connection needed.

1. Extract the archive into its own folder. Start with a disposable NTFS test folder. Avoid cloud sync, private data, other users’ folders and actively changing trees.
2. Put two identical nonempty files, a zero-byte file and an empty folder in the test folder. Open Declutter.exe. Choose the folder and start a Quick scan. Quick uses metadata. Large means at least 100 MiB. Age uses last modification relative to the UTC scan start. The months button changes the next scan's cutoff. Older files may still be useful.
3. Click Quick to switch to Smart and scan again. Confirm local content reading. Look for a shared duplicate number. Double-click a result or use Space to toggle selection. At least one verified copy must remain. Locking clears a selection. Locks only apply to the current result set. Rescanning clears them.
4. Switch to Persian or Advanced and check that your picks remain. Preview shows a simulation, with at most 12 names. No files are moved or deleted. Logical size does not predict free space.
5. Advanced offers a numeric CSV on the clipboard with no names or paths. Copying replaces clipboard contents. Diagnostics shows the last ten scans in memory. Closing the window clears this session.

The app uses Windows enumeration. Everything is tested separately in CI. Network shares, removable drives, mapped aliases, reparse points and long paths are unsupported. Known protected folders and multiple hard links are skipped. Automatic detection of arbitrary sync locations and aliases is incomplete. Duplicate verification compares the main data stream only. Scan results are a snapshot. No cleanup or recovery operations are included.

## Scanning a drive

Choose **Drive or folder**, select a fixed NTFS drive under **This PC**, then use **Quick → Start scan**. You can choose the drive containing Declutter. The scanner excludes its executable, DeclutterData and known protected locations. Skipped areas have unknown size. Read the error and skip counts before interpreting results. Smart can read large amounts of file content, so try it on smaller trusted folders first.

## Dashboard walkthrough

- **Overview** shows available drive space when idle. During a scan it shows elapsed time and entries checked. The entry count includes directories and skipped entries. During duplicate checks watch KiB read instead. Results show matches only. **Scan history** keeps up to ten summaries in memory.
- **Applications** starts empty. Choose **List installed apps** to read local desktop registrations. Sort by name or reported size. Missing sizes appear as Unknown. Registrations may overlap or omit programs. Usage tracking, Store inventory and uninstall commands are unavailable.
- **Browser cleanup** and **Temporary files** use fictional entries only. Switch browsers with **Next browser**. Advanced mode reveals developer caches. Preview includes picks across all sample lists, including hidden ones. Folder results stay separate.
- **Protection rules** applies to sample categories only. Select a category and choose a rule. Excluding or locking clears its selections. Allowing review requires confirmation when it reduces protection. Built-in scan exclusions cannot be changed here.
