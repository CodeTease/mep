# Changelog

All notable changes to **Mep** (`mepcli`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/). Release dates reflect the npm publication date when a version was published, and the Git tag date otherwise.

> **Baseline: v1.0.0 (2026-02-04).** This changelog uses `v1.0.0` as its baseline. The v1.0.0 entry records the baseline itself; every entry for a later version describes changes made after that stable release. Releases before v1.0.0 are summarized in [Earlier history](#earlier-history) for context.

## [Unreleased]

### Added

- Exported `ColorPrompt` and `SliderPrompt` from the package entry point (`src/index.ts`).

### Changed

- **Performance**
  - Detect duplicate and empty keys in a single pass when submitting `map`.
  - Collect matching filtered choices in one pass in `multiSelect`.
  - Group `region` overlays by map row once per render instead of scanning all regions per cell.
  - Index targets by ID once when resolving submitted links in `match`.
  - Index legend entries by value once per frame in `heatmap`.
  - Index selected path nodes once per frame in `pattern`.
  - Stat each autocomplete candidate once per directory scan in `file`.
- **CI, documentation, and tooling**
  - Expanded Bun CI test runs across `ubuntu-latest`, `windows-latest`, and `macos-latest`, scoped workflow triggers to build- and test-relevant paths, and updated `actions/checkout` to `v7`.
  - Added `.gitattributes` to enforce LF line endings for text files and binary handling for media assets.
  - Added GitBook Site Git Sync configuration (`docs/gitbook-docs.yaml`) and updated documentation for color formatting, slider bounds, dial precision, case-insensitive keypress filtering, phone empty-input validation, multi-line snippet carets, seat navigation, spreadsheet shortcuts, pipeline timeouts and completion hooks, and contributor test expectations.
  - Updated development dependencies (`@swc/core`, `@types/node`, and `typescript`) and the lockfile.

### Fixed

- **Lifecycle, timers, and pipelines**
  - Attach `stdin` listeners before the initial render in `Prompt.run()`, cleaning up if initial render throws so prompts settling during first render do not leak listeners.
  - Ignore `EPIPE` when writing spinner frames, so a closed output pipe does not crash the prompt.
  - Let host `SIGINT` listeners finish their cleanup before the spinner exits.
  - Run `onPipelineComplete` only when a `pipeline` succeeds, preventing failed or aborted runs from invoking it or masking the original error.
  - Guard the `context` passed to timed `pipeline` steps so late property writes, deletions, prototype changes, and extensibility changes are dropped after the step settles.
  - Clear the `gauge` animation and delayed submit timers on stop and cleanup.
  - Clear the `editor` auto-launch timer (`waitUserInput: false`) before spawning and on cleanup so `Enter` or `Ctrl+C` cannot trigger duplicate or post-cancel launches.
  - Complete `wait` immediately when `seconds <= 0` (auto-submitting when `autoSubmit` is enabled), and render `"Done!"` without the Enter prompt when `autoSubmit` is enabled.
  - Start the `spam` decay timer when the prompt runs.
  - Finalize an `exec` prompt on close instead of relying on process exit.
  - Restore the console after overlapping `tasks` runners stop.
- **Async input and search**
  - Ignore async `suggest` callbacks in `text` that resolve after the prompt has settled.
  - Track search generations in `autocomplete` so stale in-flight searches cannot clear the loading state or overwrite newer results.
  - Ignore edits and repeated submissions while async verification is pending in `quizText`, and guard closed prompts from late verification or validation callbacks.
  - Cancel pending debounced searches on cleanup and Backspace in `fuzzySelect` and `fuzzyMultiColumn`, and restore the full choice list when clearing a no-match filter in `fuzzySelect` without letting a stale search reset the selection.
- **Selection and cursors**
  - Track the `selectRange` and `multiRange` anchors by choice identity instead of filtered position.
  - Keep `transfer` cursors on real items after moving entries.
  - Keep the `sortGrid` cursor and swaps inside ragged rows.
  - Start a `pattern` drag on left press regardless of prior pointer motion.
  - Avoid mutating the caller's initial array in `list`.
  - Handle an empty choices list in `slot`.
  - Ignore `Space` on empty choices in `dependency`, and validate queued dependency indices before mutating `checkedState`.
  - Render `region` maps that contain no regions.
  - Handle empty `miller` data without crashing.
  - Clear the `breadcrumbSearch` overlay when drilling down.
  - Reveal the unfiltered choice list in `quizSelect` so the correct answer stays visible even when filtered out, keep both answers inside the visible window, and submit the captured selection value instead of a filtered position.
  - Constrain horizontal moves in `seat` to selectable seats in the current row and pick the nearest selectable seat when moving vertically, skipping empty or all-gap rows so offset and ragged seats remain reachable.
  - Use `Ctrl+S` instead of `s` to save and exit `spreadsheet`, allowing `s` to start cell editing in navigation mode; ignore Backspace in navigation mode and guard missing columns before editing.
- **Input and value handling**
  - Preserve surrogate pairs in `input`, keeping emoji and non-BMP characters intact.
  - Parse clock strings supplied as the initial `time` value.
  - Parse prefixed and partial versions in `semver`.
  - Clamp the day when changing months in `date`.
  - Clamp the day when paging months and years in `calendar`, and keep `End` within the current month.
  - Submit the exact initial value when a `byte` prompt is left untouched.
  - Preserve untouched initial expressions in `cron`.
  - Keep `0` and `false` values when editing `spreadsheet` cells, and ignore editing when there are no rows.
  - Render invalid `Date` values in `dataInspector` without throwing.
  - Honor the requested `format` (`'hex'`, `'rgb'`, or `'hsl'`) for both the preview and submitted value in `color`.
  - Clamp the initial value to `[min, max]` in `slider` (defaulting `NaN` or omitted `initial` to `min`) and avoid `Infinity` overflow across extreme bounds.
  - Derive rounding precision in `dial` from `min`, `max`, `step`, and `initial` (up to 12 decimal places), keeping initial, clamped, displayed, and submitted values consistent.
  - Honor `0` for `min` and `max` bounds and number-key input in `rating`.
  - Match `keys` allowlist entries case-insensitively in `keypress` while returning the letter as typed.
  - Reject empty numbers in `phone` before invoking any custom `validate` callback instead of submitting a bare dial code.
- **External tools and rendering**
  - Reject `diff` when the delegated editor is cancelled.
  - Guard `setRawMode` in `editor` on non-TTY stdin.
  - Clone `kanban` column structure without JSON serialization.
  - Prevent duplicate editors and stdin listeners in `curl`, and omit the `'http://localhost...'` placeholder URL from the submitted command when empty while keeping it in the live preview (including CMD preview).
  - Resolve the caret row and visible column (`stringWidth`) from plain text in `snippet`, keeping the caret on the row of the focused placeholder in multi-line templates.
  - Check own properties in `highlight` so inherited `Object.prototype` names do not resolve as language highlighters.
  - Avoid negative padding for wide and ZWJ `emoji`.

### Tests

- Added dedicated unit test suites for `breadcrumbSearch`, `byte`, `color`, `curl`, `dataInspector`, `date`, `dependency`, `dial`, `diff`, `editor`, `exec`, `file`, `fuzzySelect`, `fuzzyMultiColumn`, `gauge`, `heatmap`, `keypress`, `miller`, `multiSelect`, `pattern`, `quizSelect`, `quizText`, `rating`, `region`, `seat`, `selectRange`, `semver`, `slot`, `sortGrid`, `spam`, `spreadsheet`, `transfer`, and `wait`.
- Added regression coverage for the fixes and performance optimizations above across existing test suites (`autocomplete`, `base`, `calendar`, `highlight`, `input`, `kanban`, `list`, `match`, `phone`, `pipeline`, `slider`, `snippet`, `spinner`, `tasks`, `text`, `time`, and `prompts`).
- Made `curl` and `exec` tests cross-platform across Linux, macOS, and Windows.

## [2.0.0-rc.2] - 2026-11-16

### Added

- Expanded the Bun test suite with prompt-specific tests for autocomplete, base prompt lifecycle, calculator, calendar, checkbox, code, form, kanban, list, match, multi-column selection, multi-range, number, OTP, regex, schedule, slider, snippet, spinner, table, theme, time, and other prompts.

### Changed

- Migrated formatting and linting to Bun's native tooling (`bun fmt`, `bun lint`) with `bunfig.toml`: four-space indentation, single quotes, and a 120-character line width. The previous Biome configuration was removed.
- Added `AGENTS.md` and updated the CI and contribution documentation for the Bun-based workflow.

### Security

- Replaced `Function` evaluation in `calculator` with a dedicated safe expression parser.

### Fixed

- **Validation and submission**
  - Await async `validate` callbacks before submitting in `text`, `list`, and `phone`.
  - Surface validator errors thrown while submitting a `form`.
  - Make `Tab` advance focus in `form` instead of moving backwards.
  - Reject malformed numeric input on submit in `number`.
  - Evaluate stateful `regex` test cases from a clean `lastIndex`.
- **Empty states and data integrity**
  - Handle empty data arrays in `table` and `schedule`.
  - Handle an empty fields array in `form`.
  - Keep committed `multiRange` ranges stable across filtering.
  - Discard a pending `autocomplete` search once the prompt settles.
  - Avoid inserting `undefined` when moving out of an empty `kanban` column.
  - Guard pick and link actions in `match` for empty lists.
  - Ignore edit keys in `snippet` and `code` when the template has no placeholders.
  - Keep the last valid country in `phone` when the country filter becomes empty.
  - Edit a copy of the data in `spreadsheet`, so cancelling leaves the input untouched.
  - Enforce the documented `calendar` min/max bounds and clone range anchors instead of sharing the cursor.
  - Apply an assigned `MepCLI.theme` to the shared theme.
  - Clear the step timeout timer in `pipeline` after the step settles.
  - Keep the `otp` cursor inside the fixed slot array.
  - Skip separators during `multiColumnSelect` navigation.
  - Escape percent signs in `curl` commands generated for CMD.
- **Rendering and formatting**
  - Honor `spinner.stop(message, type)` and terminate the prompt line.
  - Terminate the prompt line when `checkbox` submits.
  - Render the handle for a zero-length `slider` range.
  - Measure truncation width with `isWideCodePoint` in the prompt base class.
  - Wrap minute values back onto the step grid and align the minute preview in `time`.

## [2.0.0-rc.1] - 2026-09-01

### Added

- `map` masking via `mask`, which accepts either a boolean or a `(key, value) => boolean` callback.
- Multiple phone masks per country in `phone`. The prompt chooses the mask dynamically from the entered length, and strict validation accepts any valid mask length while reporting the expected lengths.

### Changed

- Cut the first 2.0 release candidate and refreshed package dependencies.

## [2.0.0-beta.4] - 2026-03-15

### Added

- Extension Registry system:
  - `MepCLI.register(type, PromptClass)` registers a custom prompt.
  - `MepCLI.prompt({ type, ...options })` runs registered prompts through one unified, type-safe API.
  - The `ExtensionRegistry` interface supports declaration merging for typed options and results.
  - Built-in prompt types can be overridden; registering a duplicate type warns before replacing the existing implementation.
  - Public exports for custom prompt authoring: `Prompt`, `PromptConstructor`, `InputParser`, `ANSI`, `stringWidth`, `truncate`, and `stripAnsi`.
- Extension Registry guide, example, and unit tests.

### Changed

- Updated the license year to 2026.

## [2.0.0-beta.3] - 2026-03-04

### Changed

- Migrated linting and formatting from ESLint to Biome.
- Build output now separates JavaScript compilation (SWC) from declaration generation (`tsc`), and the published package entry points were corrected.
- Enabled SWC minification and disabled source maps to reduce the unpacked package size.
- Updated CI and contribution documentation.

## [2.0.0-beta.2] - 2026-03-02

### Changed

- Completed the Bun migration for development and tests: `bun test` replaced Jest, `bun example.ts` replaced `ts-node`, and the Jest configuration and related dependencies were removed.
- Cleared the remaining experimental annotations from `exec` and `Pipeline`.
- Updated the README Pipeline section to match the upgraded Pipeline API.

## [2.0.0-beta.1] - 2026-03-02

### Added

- Additional license data for a wider range of licenses.

### Changed

- Moved the project toolchain to Bun and SWC: added `.swcrc`, switched CI to Bun, replaced the npm lockfile with `bun.lock`, and added a `typecheck` script.
- Refactored `SelectRangePrompt` and its base class for stricter type safety.
- Changed repository links from the `dev` branch to `main`.

### Fixed

- Corrected visual issues in the split-view `license` prompt.
- Fixed documentation typos and spacing.

## [1.4.0] - 2026-02-22

### Added

- Major `Pipeline` workflow-engine upgrade:
  - Named and anonymous steps, including merging a partial object into the context.
  - Conditional anonymous steps with `stepIf(condition, action)`.
  - Nested pipelines as step actions.
  - Per-step `transform`, `validate`, `timeout`, `fallback`, `optional`, and `onError` options.
  - Pipeline-level validation and lifecycle hooks: `onPipelineStart`, `onPipelineComplete`, `onStepStart`, `onStepComplete`, and `onError`.
  - Global cancellation through an `AbortSignal`.
  - Early exit with `PipelineExit`.
  - Typed `PipelineValidationError`, `PipelineTimeoutError`, and `PipelineAbortError` errors.
  - `TaskRunner` propagation into nested pipeline steps.
- Expanded Pipeline tests and an updated pipeline demo.

### Changed

- Reworked the Pipeline documentation around the new step types, validation, hooks, error handling, and TaskRunner integration.

## [1.3.2] - 2026-02-21

### Added

- Unit tests for `ConfirmPrompt` and `TextPrompt`.
- Multi-step sequential form example.
- Documentation for mouse support.

### Changed

- Reorganized the documentation into `getting-started/`, `features/`, `prompts/`, and `guides/` subdirectories with navigation links.
- Updated the documentation index to point at the new locations.

### Fixed

- Corrected a critical README typo.

## [1.3.1] - 2026-02-18

### Changed

- Documentation-only release: added the initial documentation set and index, covering getting started, prompt references, features, guides, testing, and contributing.
- Added a dedicated shortcuts reference under `docs/`.
- Added a documentation link to the root README.

## [1.3.0] - 2026-02-11

### Added

- Multi-shell command generation in `curl` for Bash, PowerShell, and CMD, with single-line output for CMD.
- Live output, cancellation, timeout, and detailed error reporting in `exec`, including exit code, stdout, and stderr.
- Autocomplete suggestions with ghost text in `map`; `Tab` accepts a suggestion.
- Comprehensive `exec` example.

### Changed

- Stabilized the `curl` prompt for nested prompts and removed its experimental status.
- Removed the experimental label from `exec` in the README.
- Documented the cURL shortcuts in the README.

### Fixed

- Prevented `CurlPrompt` UI artifacts when used inside nested prompts.
- Hardened cURL command escaping.

## [1.2.0] - 2026-02-06

### Changed

- Reworked the `MepCLI` API documentation with detailed types and usage examples.
- Reformatted the source, examples, and tests.
- Updated documentation URLs for the `byte`, `slot`, and `gauge` prompts and refreshed gallery media.

This release contained no intentional runtime behavior changes.

## [1.1.0] - 2026-02-05

### Added

- Syntax highlighting in `CodePrompt` for environment files, TOML, CSV, Shell, and Properties, in addition to JSON.
- Highlighter test coverage and demos for the new languages.

### Changed

- Expanded the prompt gallery with demos for calendar, code, color, cron, form, grid, heatmap, IP, kanban, map, OTP, quiz, semver, snippet, spam, time, and wait prompts.
- Moved the heatmap demo media into `media/`.

### Fixed

- Corrected a gallery typo and a linting issue in the highlighter.

## [1.0.1] - 2026-02-04

### Fixed

- Restored the cursor position on exit for multi-line prompts.

## [1.0.0] - 2026-02-04

**Baseline release.** Mep's first stable release and the reference point for this changelog.

At this baseline, Mep provided:

- 70+ prompt types covering basic input, selection and pickers, advanced layouts, specialized inputs, gamified prompts, and CLI utilities.
- The unified `MepCLI` facade for invoking prompts.
- The `Pipeline` sequential workflow engine and the `TaskRunner` for concurrent spinners and progress bars.
- Zero runtime dependencies.
- Keyboard and mouse navigation, including scrolling and click interaction.
- Theming, validation, cursor editing, and Unicode fallback for limited terminals.
- TypeScript types and CommonJS output for Node.js.

## Earlier history

Versions released before the v1.0.0 baseline are summarized here for context; they are not part of the detailed changelog above.

| Versions | Released | Summary |
| :--- | :--- | :--- |
| 0.1.0 | 2025-11-20 | First npm publication: initial `text`, `password`, `select`, `checkbox`, and `confirm` prompts with validation, cursor editing, and ANSI styling. |
| 0.2.0 – 0.2.7 | 2025-11-24 – 2025-12-27 | Early tagged releases. Added emoji support, diff rendering, the input parser, and improved return types for choice-based prompts. |
| 0.3.0 | 2026-01-12 | Added graceful Unicode degradation and a shared symbol set, including the `MEP_NO_UNICODE` override for ASCII-only terminals. |
| 0.4.0 | 2026-01-13 | Added SGR mouse tracking, the `rating` prompt, mouse scrolling for slider/date/toggle/confirm prompts, and date-prompt fixes. |
| 0.5.0 | 2026-01-24 | Added async `autocomplete`, sortable `sort`, and `table` prompts, and refactored the spinner into an instance-based architecture. |
| 0.5.5 | 2026-01-25 | Added the `editor`, `tree`, and `keypress` prompts. |
| 0.6.0 | 2026-01-30 | Major prompt expansion: calendar, grid, color, cron, transfer, range, code, tree-select, form, snippet, wait, spam, and secret prompts, plus keyboard shortcuts and broader mouse support. |
| 0.6.1 | 2026-01-31 | Added the zero-flicker rendering engine and a robust linear-scan diff engine. |
| 1.0.0-beta.1 – rc.2 | 2026-02-02 – 2026-02-04 | Stabilization series that added PhonePrompt, Pipeline, TaskRunner, and the remaining prompt set (license, dependency, regex, box, connection string, cURL, schedule, data inspector, exec, and advanced navigation prompts), and removed the Terminal and Mnemonic prompts; released v1.0.0. |

[unreleased]: https://github.com/CodeTease/mep/compare/v2.0.0-rc.2...HEAD
[2.0.0-rc.2]: https://github.com/CodeTease/mep/compare/v2.0.0-rc.1...v2.0.0-rc.2
[2.0.0-rc.1]: https://github.com/CodeTease/mep/compare/v2.0.0-beta.4...v2.0.0-rc.1
[2.0.0-beta.4]: https://github.com/CodeTease/mep/compare/v2.0.0-beta.3...v2.0.0-beta.4
[2.0.0-beta.3]: https://github.com/CodeTease/mep/compare/v2.0.0-beta.2...v2.0.0-beta.3
[2.0.0-beta.2]: https://github.com/CodeTease/mep/compare/v2.0.0-beta.1...v2.0.0-beta.2
[2.0.0-beta.1]: https://github.com/CodeTease/mep/compare/v1.4.0...v2.0.0-beta.1
[1.4.0]: https://github.com/CodeTease/mep/compare/v1.3.2...v1.4.0
[1.3.2]: https://github.com/CodeTease/mep/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/CodeTease/mep/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/CodeTease/mep/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/CodeTease/mep/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/CodeTease/mep/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/CodeTease/mep/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/CodeTease/mep/releases/tag/v1.0.0
