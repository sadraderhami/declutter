# Declutter • Windows x64 engineering preview

This unsigned experimental build is for fixed local NTFS drives and folders. Windows 10 and 11 desktop verification is pending. The checksum checks downloaded bytes and does not authenticate the publisher. No installation, service, administrator privileges or network connection needed.

## What opens on Windows

The executable embeds the dashboard and uses the existing WebView2 runtime. Extract into a writable local folder. The runtime stores its profile under DeclutterData beside the executable. Declutter does not install a browser. If startup fails, the title identifies the native fallback. Use the --native switch to open that version deliberately.

Atlas shows the storage map above the folder and file type tables. Choose Roomy for larger rows. Drag the horizontal divider or focus it and press the up or down arrow. The native fallback keeps its list view.

**Auto** checks for a running Everything 1.4.1.1032 x64 process matching the tested executable. It sends the selected root to that local instance and queries its existing index. Declutter does not start Everything, install its service or rebuild the index. If the process is absent, different or fails validation, results say **Windows (fallback)**. Everything results include indexed files only. Missing files and user index exclusions may be invisible. For a directory walk including empty folders choose **Windows** in the dashboard.

## First scan

1. Extract the archive into its own folder. Start with a disposable NTFS test folder. Avoid cloud sync, private data, other users’ folders and actively changing trees.
2. Put two identical nonempty files, a zero-byte file and an empty folder in the test folder. Open Declutter.exe. Choose the folder, select Windows and start a Quick scan. Quick uses metadata. Large means at least 100 MiB. Age uses last modification relative to the UTC scan start. The months button changes the next scan's cutoff. Older files may still be useful.
3. Choose New scan, switch to Smart and scan again. Confirm local content reading. Choose **Review suggestions** to compare every path in an exact duplicate group together. The map stays available through **Back to map**. Use the checkbox to select a result. At least one verified copy must remain. Locking clears a selection. Locks only apply to the current result set. Rescanning clears them.
4. Switch to Persian or Advanced and check that your picks remain. Preview shows a simulation with paged results. No files are moved or deleted. Logical size does not predict free space.
5. Advanced results include **Reports and diagnostics**. Save a masked HTML or CSV report to a new file in a local NTFS folder, or copy a numeric CSV to the clipboard. The diagnostic ZIP contains summary.txt, system.json and settings.json with scan counts, processor count and preference values. Reports omit paths and names. No upload occurs. Copying replaces clipboard contents. The dashboard keeps ten aggregate scan summaries under DeclutterData. Clear them in History. Language, mode, theme and scan priority persist there too. Scope, individual paths, selections and sample rules reset at launch. The native fallback is session only.

Network shares, removable drives, mapped aliases, reparse points and long paths are unsupported. Known protected folders and multiple hard links are skipped. Automatic detection of arbitrary sync locations and aliases is incomplete. Duplicate verification compares the main data stream only. Scan results are a snapshot. No cleanup or recovery operations are included.

Review also highlights .tmp and .temp files, installers, archives and likely screenshots from the selected scan. These are filename hints. Declutter does not check whether a temporary file is in use, inspect archive contents or recommend deletion based on a name. The sample simulations remain fictional. Choose **Check sizes on this device** for a separate metadata-only view.

## Resource settings

In Settings, Eco requests Windows background scheduling for the next scan, Balanced runs the worker below normal priority and Performance uses normal priority. All three currently use one worker. Advanced results show throughput and bytes read for duplicate checks. The summary includes elapsed time, including pauses.

**Smart scan cache** is off by default. When enabled, DeclutterData holds at most 16,384 fingerprint records with file and volume IDs, dates and sizes. A fingerprint can identify a known file. Do not share your DeclutterData directory. Smart still reopens each candidate and compares matching content byte for byte. Clear the cache to force fresh fingerprints. Clearing history and clearing cache are independent.

## Scanning a drive

Choose **Drive or folder**, select a fixed NTFS drive under **This PC**, then use **Quick → Start scan**. You can choose the drive containing Declutter. The scanner excludes its executable, DeclutterData and known protected locations. Skipped areas have unknown size. Read the error and skip counts before interpreting results. Smart can read large amounts of file content, so try it on smaller trusted folders first.

## Dashboard walkthrough

- **Overview** shows available drive space when idle. During a scan it shows elapsed time and entries checked. The entry count includes directories and skipped entries. During duplicate checks watch KiB read instead. Atlas shows eligible files. Review suggestions shows the flagged items. **History** keeps up to ten aggregate summaries in DeclutterData when storage is available.
- **Applications** starts empty. Choose **List / refresh** to read local desktop registrations. Sort by name or reported size. Missing sizes appear as Unknown. Registrations may overlap or omit programs. Usage tracking, Store inventory and uninstall commands are unavailable.
- **Browser cleanup** and **Temporary files** start with fictional entries. Choose **Check sizes on this device** and press Measure to count direct files in the Default profile disk cache for Chrome, Edge or Brave, Firefox local cache2 entries, or .tmp and .temp files directly in Local AppData’s Temp folder. Other profiles, custom locations and nested folders may be omitted. Only metadata is read. Measured items cannot be selected or combined with simulation data. Switch back to sample simulation to try category choices. Switch browsers using the browser menu. Advanced mode reveals developer caches. Preview includes picks across all sample lists, including hidden ones. Folder results stay separate.
- **Protection rules** applies to sample categories only. Select a category and choose a rule. Excluding or locking clears its selections. Allowing review requires confirmation when it reduces protection. Built-in scan exclusions cannot be changed here.

## Exploring scan results

In the WebView2 dashboard, the initial table shows the largest entries first. Use the disclosure arrows to expand folders, click a column to sort, or double-click a folder in the tree or map to enter it. The breadcrumb goes back up. Select a colored tile to locate its row. Highlighting never checks a box. Checkboxes apply only to review suggestions. Use Preview to inspect your picks.

Sizes cover eligible scanned files. Exclusions, access errors and gaps in the Everything index can make totals incomplete. Bars show each entry’s share of its parent. Allocated is the allocation reported by Windows, with a dash for unknown. Folder dates use the newest included file modification date in UTC. The map uses logical bytes, groups smaller entries as Other and omits zero-byte entries. File colors match the extension list. Thin frames mark directories. Hover or focus a file type to highlight its tiles. Striped groups contain multiple extensions. Use the separators to resize both panels with the mouse or arrow keys. Hover a tile for its path and size. Flagged bytes are the total size of suggestions and can include multiple copies of the same file.
