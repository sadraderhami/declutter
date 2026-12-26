# Declutter interface

## Confirmed constraints

Use an offline Windows utility layout with a broom mark, English and Persian RTL, light and dark themes, and keyboard navigation. A person looking for space should be able to find the largest folder, see its contents and understand coverage. Highlighting a tile never selects a file for cleanup. A size is a measurement, not a promise of savings. Keep safety locks, sample labels, skipped paths and simulation boundaries visible.

## Selected layout — Atlas

The owner chose Atlas on December 26. Both sample scans and the Windows WebView2 dashboard open results with the shaded storage map above resizable folder and extension tables. Compact rows are the default. Roomy increases row height for this session. The Windows native fallback remains a simpler list.

## Comparison archive

Open prototype/index.html and choose **Compare three storage layouts**. All directions share the storage engine and the same 9,238 fictional files. The layout switch retains the current folder, highlighted item, expansion, sort, language, theme and density. Dividers reset on layout change. The back link returns to the original prototype.

| Direction | Main decision | Tradeoff |
|---|---|---|
| Graphite | Compact, aligned tables above a shaded map. | Short rows require precise targeting. Try Roomy for larger rows. |
| Ledger | Larger rows, flat tiles and a list of the five largest entries independent of table sort. | The ranking uses width on desktop and scrolls horizontally on smaller windows. |
| Atlas | Lead with the spatial view, then provide precise sizes below. | Fewer rows visible initially. |

Review all three with the same task. Find the largest directory and compare its size with Videos. Open Videos, highlight MP4, locate an individual file, then return using the breadcrumb. Try Persian and a narrow window. A large map and every table column cannot fit side by side on a phone. Keep scrolling local to each table.

## Dashboard conventions

- Use system fonts with tabular numerals. Target a 22px page title, 16px section title, 14px regular text, 12–13px compact table cells and 11px supporting text. Use a 4px spacing scale with fine adjustments for table lines and icons.
- Assign background, panel, input, divider, main text, secondary text, accent and selected state to distinct CSS variables. Reserve the accent for interactions and focus. Test text against its actual surface. Keep warning labels explicit. Preserve each file type's color across folder navigation within one scan. A type's count, extension and size remain available without color.
- Keep the folder list in descending logical size order initially. Show numbers right-aligned in English and mirror the surrounding layout in Persian. Keep paths isolated with bidi markup. Show unknown allocation as a dash.
- Use immediate responses for sorting, checking and navigation. Allow subtle button hover feedback, honor reduced motion and avoid animating thousands of tiles. Use visible focus and keyboard-operable dividers.
- Validate each screen independently using a small and a dense dataset. Keep the native fallback available.

## Reference decisions

The supplied WizTree example informed the adjacent tables and fine-grained map. Explorer informs folder disclosure and breadcrumbs. The compact panels in VS Code inform resizable work areas. The map-first alternative tests the storage overview approach associated with DaisyDisk. These are design references only.

The local review used Markdown references from pbakaus/impeccable (db52426), jakubkrehel/skills better-colors (2c72762), meodai/skill.color-expert (5bf7c77) and emilkowalski/skills animate (82d613b). Keep third-party design tooling out of the runtime. Desktop validation remains pending.

## Tab review
At laptop size, check whether the user can identify the source, current state and next action before scrolling. Keep the scan target visible in results. Distinguish passive states from commands, especially when editing a lock. When a rule link opens another page, bring that control into view. Show what is simulated beside the relevant choices. Explain empty states before offering a path forward. Label estimated sizes, missing information and the lifetime of settings and history.

## UI designer review instructions

The project agent `ui_designer` reads this guide at startup. Apply these checks in each review, including when the user requests only one cycle. Keep Atlas and the read-only beta boundaries. Treat the following dimensions and timings as starting points for visual testing. Preserve confirmed product choices if a generic design reference disagrees.

### Make the interface specific to Declutter

- Ask what the person came to do. On Overview, show the drive, available space, chosen scope and next scan action. During a scan, prioritize activity and control. In results, let the largest folders and file types occupy the space. Place coverage beside the results and selection totals beside Preview.
- Run the substitution test. If changing only the logo could turn the screen into a generic analytics dashboard, replace generic widgets with the useful path, comparison, status or action. Remove repeated headings, decorative badges, nested cards, glowing borders and gratuitous icons. Group related rows using alignment, whitespace and fine separators. Preserve boundaries where they clarify different data sources.
- Keep a quiet shell around a detailed map. Keep the map's subtle shading where it helps distinguish file boundaries. Avoid decorative gradients on headings and controls. Use the existing broom mark, consistent stroke icons and restrained typography. Check long paths, 379,124 files, an unknown size, a 0 B file and mixed Persian and English text. Never collapse unknown values to zero.
- Prefer direct, local feedback. After choosing one browser category, show that selection first in Preview. Keep simulated data clearly labeled and separate from scanned files. Explain a disabled action at the point of use. An empty screen should say what happened and offer a relevant next action.

### Buttons

- Choose at most one filled primary action per task. Before choosing a location, emphasize Choose drive or folder. Once a valid scope exists, emphasize Start scan. Keep peers of equal importance neutral. Use text actions for lower priority tasks such as Edit rule. Describe the next action with a short verb and object. Separate state (Locked) from action (Edit rule).
- Start with 4px corners for desktop controls and 8px for overlays. Match adjacent control heights and align text baselines. Use 32–36px controls for routine actions and a larger scan action only if it fits. Reserve pills for meaningful tags. Avoid stacking shadows, icons and saturated fills on the same button.
- Inspect rest, hover, pressed, keyboard focus, disabled, selected and busy states. Use a small fill or border change on hover, a firmer fill on press and an unobscured focus ring. Keep hit areas stationary. Avoid scaling and bouncing. Give icon-only controls localized accessible names and a discoverable explanation. Aim for at least 24 × 24 CSS px pointer targets or equivalent spacing. Provide table and keyboard alternatives for tiny tiles.

### Color

- Keep Atlas violet for actions and selection against neutral surfaces. Separate filled-action and foreground tokens. Keep file-type colors stable between map, legend and folders. Avoid using the accent as a default data series. Check each theme separately. Pair warning colors with plain text and selection colors with another cue.
- Measure rendered color pairs including hover backgrounds, opacity and overlays. Target 4.5:1 for ordinary text, 3:1 for large text and 3:1 for visual information needed to identify controls or states. Target a visible focus indicator at least 2px thick with 3:1 contrast against adjacent surfaces. Verify high contrast mode separately. Do not infer compliance from a screenshot.
- First checks from the December 26 stylesheet include white on #6742B4 (6.97:1) and #C7AFFF on #1B1B27 (8.93:1). Investigate #DD921B focus on white (2.56:1). Test a theme-aware outline or two-color ring. Recalculate when colors change.

### Motion

- Each animation must explain a specific change. Default to instant sorting, selection, tab switches, divider drags and map redraws. Watch for section entrance animations replaying after every render. Never stagger file rows, animate thousands of tiles or move a target beneath the pointer.
- Try 83ms for small fill changes, 167ms for a contextual reveal and up to 250ms for a larger panel. Ease out on arrival and ease in on exit. Keep frequent actions immediate. Avoid spring overshoot, pulsing decoration and artificial delays. Honor prefers-reduced-motion with immediate changes and persistent text feedback.
- Show a percentage only when a reliable total exists. Otherwise show the current phase, file count and elapsed time with indeterminate activity. Stop movement when paused. Keep Resume and Cancel reachable. Check a running interaction or timed samples with normal and reduced motion. Static screenshots alone cannot verify timing.

### Evidence and stopping rule

1. Read TESTING.md. Record the commit, build, viewport, locale and theme. Get baseline screenshots from the relevant Windows run. Use the local synthetic gallery for fast iteration. Keep native fallback, WebView2 and Mac sample evidence distinct.
2. Cover Overview, Browser cleanup, Temporary files, Applications, Protection rules, History, Preview and Settings. Include simple and advanced modes, light and dark, English and Persian, 880×650 and 1120×730. Also check the Atlas map with dense and sparse data, keyboard navigation, an empty selection, cancellation, errors and partial results. Mark untested combinations explicitly.
3. Rate each screen for task clarity, hierarchy, controls, color, motion and accessibility as pass, issue or unverified. Give each issue a visible symptom, user impact, severity and testable correction. Prioritize misleading data, inaccessible actions and lost state over decoration.
4. Fix the smallest coherent set, rerun relevant tests and compare matching before and after captures. Verify the new artifact corresponds to the change. Use only synthetic or isolated runner evidence. Never publish personal screenshots, paths or inventory. Never enable destructive operations.
5. Stop after the requested cycle count, three cycles at most, or earlier when no material issue remains. Report changes, remaining issues, evidence links and unverified states. Keep test failures visible. A passing build alone cannot establish visual quality.

### Sources for this review

- [Fluent 2 button hierarchy and wording](https://fluent2.microsoft.design/components/web/react/core/button/usage)
- [Windows geometry](https://learn.microsoft.com/en-us/windows/apps/design/style/rounded-corner) and [color](https://learn.microsoft.com/en-us/windows/apps/design/style/color)
- [Windows timing and easing](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing) and [progress controls](https://learn.microsoft.com/en-us/windows/apps/design/controls/progress-controls)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
- [Generic interface patterns to question](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
