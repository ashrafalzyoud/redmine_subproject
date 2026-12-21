# Changelog for Redmine Subproject Collapse

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 2.0.11 - 2026-12-21

### Fixed

* Redmine 5: the membership / bookmark icon (drawn by the theme as a background image of the project link) no longer sits on top of the title text. The title now keeps room for it and the icon is pinned to the first line. Detected at runtime, so Redmine 6/7 (which draw icons differently) are unaffected.

## 2.0.10 - 2026-12-21

### Changed

* The "Standard view" button now has the same blue gradient style as "Advanced view".

## 2.0.9 - 2026-12-20

### Fixed

* No more flash of the standard list before the advanced view appears: while the advanced view is being built the native list is hidden behind a calm placeholder. It is released as soon as the view is ready, on any error, and after 2 seconds at the latest. Standard mode is unaffected.

## 2.0.8 - 2026-12-20

### Added

* **Standard / Advanced switch.** The projects page now opens with Redmine's own list by default and shows an "Advanced view" button above it; the advanced workspace has a "Standard view" button in its toolbar. The choice is stored in a cookie (`sc_mode`), so the server skips the metrics queries entirely while a user stays on the standard list.
* New admin setting "Projects page shows" (Administration -> Plugins -> Configure) to choose the default for users who have not switched: standard (default) or advanced.

## 2.0.7 - 2026-12-20

### Changed

* Expand all / Collapse all are now two refined pill buttons: teal gradient with an "unfold" icon and indigo gradient with a "fold" icon, soft shadow, subtle hover lift, calm grey when disabled. Descriptions pill is sky blue, Fullscreen is neutral slate.

## 2.0.6 - 2026-12-20

### Changed

* Table view is now grouped sector by sector: each sector is a tinted header row, its subprojects follow one under the other (depth first, indented per level) and every row carries a sequence number (1, 1.1, 1.1.1 ...). Sorting applies within each level.

## 2.0.5 - 2026-12-20

### Fixed

* Opening a saved project query (`?query_id=...`) no longer expands every sector; only real filters (`f[]`, `name`, `search`) do.
* Tile titles are aligned: the folder icon always sits on the first line and the text wraps beside it.

### Changed

* Project details are hidden by default (remembered once toggled); default view is collapsed and sorted by most subprojects.
* Toolbar actions are coloured and carry icons (expand/collapse, descriptions, details, fullscreen, reset); toggles are pills that fill when active.
* Tiles are more compact (96px) while project details are hidden.

## 2.0.4 - 2026-12-20

### Changed

* Toolbar redesigned: Sector / Filter / Sort are labelled fields on one row; below them an action bar with a segmented Collapse all | Expand all control, pill toggles for descriptions and project details, then Fullscreen and Reset.
* Filter options show how many projects match each choice; empty choices are disabled.
* New sort **Most subprojects**, now the default sort (Reset returns to it).
* Everything starts collapsed: the saved fold state and sort preference were re-keyed once so old "open" states no longer override the default. The "Smart" initial state was removed; a saved "smart" setting falls back to "All collapsed".
* Sector cards in a row stretch to the same height.

## 2.0.3 - 2026-12-20

### Changed

* Cards view: every sector card and first-level project tile now has the same height (150px minimum, uniform rows), titles are clamped to two lines, and the redundant per-tile project count is hidden (the badge remains).

## 2.0.2 - 2026-12-20

### Changed

* Default state is now **collapsed** (everything folded); "Smart" stays available as an option. An unknown or missing setting falls back to collapsed. If you already saved the plugin settings, pick "All collapsed" once under Administration -> Plugins -> Configure.
* Closed issues count as 100% when computing a project's progress, so projects with many closed issues are no longer understated.

### Fixed

* Removed CSS container queries (`container-type` / `@container`), which made card columns collapse to ~75px on some themes; responsive rules now use plain `@media` queries.

### Added

* `test/standalone_test.rb` runs without Redmine (`ruby test/standalone_test.rb`); `test/verify_project_metadata.rb` remains the full check via `rails runner`.

## 2.0.1 - 2026-12-20

* Added a remembered display option for showing or hiding per-project rollups, status, progress, task details and action shortcuts in the portfolio views.

## 2.0.0 - 2026-12-20

### Added

* Arabic/English project portfolio with smart cards, tree, table, compact directory and organizational chart.
* Search, project filters, sorting, favorites, display preferences and permission-aware module shortcuts.
* Native issue status, done-ratio progress and overdue issue indicators, aggregated across the visible project hierarchy.
* Configurable initial view and metrics, with responsive RTL layout and stable sector colors.

### Changed

* The project board is progressively enhanced and retains the native Redmine project query and permissions.

## 1.1.1 - 2026-12-20

### Changed

* Back to the 1.1.0 card layout and behaviour (the data-driven sizing, forced grid/flex layouts and "Smart" state of 1.2.0 - 1.5.0 are removed)
* Kept from later versions: a distinct colour per sector (never two sectors with the same colour) and the "Fixed colour per sector" setting

## 1.5.0 - 2026-12-20

### Added

* Self-checking layout: after laying out the grid the script measures a card; if it is far narrower than its column should be (something distorts the grid), it switches to a flex layout with percentage widths (`data-sc-mode="flex"`)
* `?sc_layout=flex` in the URL forces the flex layout (manual escape hatch / testing)

## 1.4.3 - 2026-12-20

### Fixed

* Themes making `#projects-index` a flex row (toolbar and list side by side, list squeezed to a fraction of the width): container forced to block, list and toolbar forced to full width

## 1.4.2 - 2026-12-20

### Fixed

* Themes that pin cards with their own `grid-row`/`grid-column`/fixed width (all cards in one row of narrow columns): the script now places every top-level card inline with `!important`

## 1.4.1 - 2026-12-20

### Fixed

* Themes using `grid-auto-flow: column` (or masonry rows) squeezed all cards into one row of narrow columns: row flow is now forced in CSS and inline

## 1.4.0 - 2026-12-20

### Fixed

* Broken column widths / squeezed cards on themes with their own column rules: the grid is now measured by the script (equal columns) and applied inline with `!important`; CSS container queries removed

### Changed

* Expand all / Collapse all: own full-width row, bigger buttons with arrows
* Selectors use a doubled id so theme rules cannot outrank the plugin

## 1.3.0 - 2026-12-20

### Added

* Every sector (top-level project) gets its own distinct colour: stable per project, shifted to a free hue so two sectors never share one (12-colour palette)
* Setting "Fixed colour per sector": pin a sector with `identifier = hue (0-360)` or `identifier = #hex`

## 1.2.0 - 2026-12-20

### Added

* Data-driven layout: each project is measured (descendants, depth); opened cards take 1 column, 2 columns or the full row accordingly, dense packing fills gaps, heavy subprojects get a wider tile with a two-column tree
* New default "Smart" initial state: small groups open, big ones collapsed
* Count pill gets stronger for bigger families

## 1.1.0 - 2026-12-20

### Changed

* New card design: responsive grid, accent colour per top-level project, opened cards span the full row with their subprojects as tiles, deeper levels as a compact tree, count pills, round toggles, smooth open animation (reduced-motion aware)
* Works over themes that lay the list out with CSS columns

## 1.0.0 - 2026-12-20

### Added

* Redmine 6 and 7 support (still 5)
* Settings page, per-user remembered state, subproject counter, separate expand/collapse all buttons
* Arabic translation and RTL support, translations moved to Redmine locale files

### Changed

* Rewritten without jQuery, accessible `<button>` toggles
* Assets renamed to `subproject_collapse.js/.css`; hook replaced by a view partial

### Fixed

* "Collapse all Expand all" link text and double toggling of the global link
* Subprojects staying hidden when JavaScript fails

## 0.2.0 - 2023-01-05

### Added

* Redmine 5 Support (breaking change)
* translations (en, de, fr, pl, ja)

### Changed

* loading of plugin assets to load only on projects index page

## 0.1.0 - 2021-10-11

### Added

* subproject list collapse with toggle link to collapse all or undo it

## 0.0.1 - 2017-03-14

### Added

* initial commit
