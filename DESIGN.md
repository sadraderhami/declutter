# Declutter interface

## Confirmed constraints

Use an offline Windows utility layout with a broom mark, English and Persian RTL, light and dark themes, and keyboard navigation. A person looking for space should be able to find the largest folder, see its contents and understand coverage. Highlighting a tile never selects a file for cleanup. A size is a measurement, not a promise of savings. Keep safety locks, sample labels, skipped paths and simulation boundaries visible.

## Proposed directions for review

Open prototype/index.html and choose **Compare three storage layouts**. All directions share the storage engine and the same 9,238 fictional files. The layout switch retains the current folder, highlighted item, expansion, sort, language, theme and density. Dividers reset on layout change. The back link returns to the original prototype.

| Direction | Main decision | Tradeoff |
|---|---|---|
| Graphite | Compact, aligned tables above a shaded map. Recommended for frequent drive inspection. | Short rows require precise targeting. Try Roomy for larger rows. |
| Ledger | Larger rows, flat tiles and a list of the five largest entries independent of table sort. | The ranking uses width on desktop and scrolls horizontally on smaller windows. |
| Atlas | Lead with the spatial view, then provide precise sizes below. | Fewer rows visible initially. |

Review all three with the same task. Find the largest directory and compare its size with Videos. Open Videos, highlight MP4, locate an individual file, then return using the breadcrumb. Try Persian and a narrow window. A large map and every table column cannot fit side by side on a phone. Keep scrolling local to each table.

## Conventions to carry into the chosen direction

- Use system fonts with tabular numerals. Target a 22px page title, 16px section title, 14px regular text, 12–13px compact table cells and 11px supporting text. Use a 4px spacing scale with fine adjustments for table lines and icons.
- Assign background, panel, input, divider, main text, secondary text, accent and selected state to distinct CSS variables. Reserve the accent for interactions and focus. Test text against its actual surface. Keep warning labels explicit. Preserve each file type's color across folder navigation within one scan. A type's count, extension and size remain available without color.
- Keep the folder list in descending logical size order initially. Show numbers right-aligned in English and mirror the surrounding layout in Persian. Keep paths isolated with bidi markup. Show unknown allocation as a dash.
- Use immediate responses for sorting, checking and navigation. Allow subtle button hover feedback, honor reduced motion and avoid animating thousands of tiles. Use visible focus and keyboard-operable dividers.
- Validate each screen independently using a small and a dense dataset. Bring the chosen layout to Windows only after review. Keep the native fallback available.

## Reference decisions

The supplied WizTree example informed the adjacent tables and fine-grained map. Explorer informs folder disclosure and breadcrumbs. The compact panels in VS Code inform resizable work areas. The map-first alternative tests the storage overview approach associated with DaisyDisk. These are design references only.

The local review used Markdown references from pbakaus/impeccable (db52426), jakubkrehel/skills better-colors (2c72762), meodai/skill.color-expert (5bf7c77) and emilkowalski/skills animate (82d613b). Keep third-party design tooling out of the runtime. The review is not a release or approval of any direction.
