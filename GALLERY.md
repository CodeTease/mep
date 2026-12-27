# Mep Gallery

A visual showcase of **Mep** interactive prompts, utilities, and workflows recorded from [`examples/`](examples/) using [VHS](https://github.com/charmbracelet/vhs) tapes in [`assets/tapes/`](assets/tapes/).

> Looking for a single script covering additional prompts without standalone files in `examples/` (such as `secret`, `slider`, `range`, `rating`, `sort`, `transfer`, `keypress`, and `editor`)? See [`example.ts`](example.ts).

## Contents

- [Basic Inputs & Forms](#basic-inputs--forms) — `text`, `password`, `number`, `toggle`, `confirm`, `form`, `date`, `time`, `color`, `list`, `byte`, `otp`
- [Selection & Navigation](#selection--navigation) — `select`, `multiSelect`, `checkbox`, `autocomplete`, `fuzzySelect`, `fuzzyMultiColumn`, `multiRange`, `dependency`, `license`
- [Filesystem & Trees](#filesystem--trees) — `file`, `tree`, `breadcrumb`, `treeSelect`, `breadcrumbSearch`
- [Date, Time & Scheduling](#date-time--scheduling) — `calendar`, `time`, `cron`, `schedule`
- [Data Visualization & Layouts](#data-visualization--layouts) — `table`, `heatmap`, `kanban`, `schedule`, `draw`, `grid`, `map`, `box`, `color`
- [Developer, Network & CLI Tools](#developer-network--cli-tools) — `code`, `snippet`, `regex`, `semver`, `ip`, `phone`, `connectionString`, `curl`, `exec`
- [Gamified & Quizzes](#gamified--quizzes) — `slot`, `gauge`, `spam`, `quizSelect`, `quizText`
- [Utilities, Workflows & Extensions](#utilities-workflows--extensions) — `spinner`, `wait`, `tasks`, `Pipeline`, `MepCLI.register`

---

## Basic Inputs & Forms

### Basic Prompts Suite

Demonstrates `text` (with validation), `password`, `number` (step increments), `toggle`, and `confirm`.

- **Example:** [`examples/basic-prompts.ts`](examples/basic-prompts.ts) · **Tape:** [`assets/tapes/basic-prompts.tape`](assets/tapes/basic-prompts.tape)

![Basic Prompts Suite](assets/media/basic-prompts.gif)

### Form Prompt

Multi-field input form with field navigation (`Tab` / arrows) and per-field validation.

- **Example:** [`examples/form-prompt.ts`](examples/form-prompt.ts) · **Tape:** [`assets/tapes/form-prompt.tape`](assets/tapes/form-prompt.tape)

![Form Prompt](assets/media/form-prompt.gif)

### Form, Date, Time, Color & List Suite

Walks through `form`, `date` (with `min` constraints), `time`, `color`, and `list` tag entry.

- **Example:** [`examples/form-prompts.ts`](examples/form-prompts.ts) · **Tape:** [`assets/tapes/form-prompts.tape`](assets/tapes/form-prompts.tape)

![Form, Date, Time, Color & List Suite](assets/media/form-prompts.gif)

### Byte Prompt

Memory/storage size input with unit switching across `B`, `KB`, `MB`, `GB`, `TB`, and `PB`.

- **Example:** [`examples/byte-prompt.ts`](examples/byte-prompt.ts) · **Tape:** [`assets/tapes/byte-prompt.tape`](assets/tapes/byte-prompt.tape)

![Byte Prompt](assets/media/byte-prompt.gif)

### OTP Prompt

Fixed-length verification code input with per-digit cursor slots and automatic submission.

- **Example:** [`examples/otp-prompt.ts`](examples/otp-prompt.ts) · **Tape:** [`assets/tapes/otp-prompt.tape`](assets/tapes/otp-prompt.tape)

![OTP Prompt](assets/media/otp-prompt.gif)

---

## Selection & Navigation

### Selection Prompts Suite

Showcases `select`, `multiSelect`, `checkbox`, async `autocomplete`, and `fuzzySelect`.

- **Example:** [`examples/selection-prompts.ts`](examples/selection-prompts.ts) · **Tape:** [`assets/tapes/selection-prompts.tape`](assets/tapes/selection-prompts.tape)

![Selection Prompts Suite](assets/media/selection-prompts.gif)

### Fuzzy Multi-Column Select Prompt

2D grid selection combined with real-time fuzzy matching and character highlighting.

- **Example:** [`examples/fuzzy-multi-column-prompt.ts`](examples/fuzzy-multi-column-prompt.ts) · **Tape:** [`assets/tapes/fuzzy-multi-column-prompt.tape`](assets/tapes/fuzzy-multi-column-prompt.tape)

![Fuzzy Multi-Column Select Prompt](assets/media/fuzzy-multi-column-prompt.gif)

### Multi-Range Prompt

Select multiple discontinuous commit ranges by anchoring start and end points with `Space`.

- **Example:** [`examples/multi-range-prompt.ts`](examples/multi-range-prompt.ts) · **Tape:** [`assets/tapes/multi-range-prompt.tape`](assets/tapes/multi-range-prompt.tape)

![Multi-Range Prompt](assets/media/multi-range-prompt.gif)

### Dependency Prompt

Checkbox list that automatically resolves `dependsOn`, `conflictsWith`, and `triggers` rules.

- **Example:** [`examples/dependency-prompts.ts`](examples/dependency-prompts.ts) · **Tape:** [`assets/tapes/dependency-prompts.tape`](assets/tapes/dependency-prompts.tape)

![Dependency Prompt](assets/media/dependency-prompts.gif)

### License Prompt

Split-view SPDX license selector displaying permissions, conditions, and limitations on the right.

- **Example:** [`examples/license-prompts.ts`](examples/license-prompts.ts) · **Tape:** [`assets/tapes/license-prompts.tape`](assets/tapes/license-prompts.tape)

![License Prompt](assets/media/license-prompts.gif)

---

## Filesystem & Trees

### Filesystem Prompts Suite

Walks through `file` (path autocomplete), `tree`, `breadcrumb`, and `treeSelect` (hierarchical multi-select).

- **Example:** [`examples/filesystem-prompts.ts`](examples/filesystem-prompts.ts) · **Tape:** [`assets/tapes/filesystem-prompts.tape`](assets/tapes/filesystem-prompts.tape)

![Filesystem Prompts Suite](assets/media/filesystem-prompts.gif)

### Tree Prompt

Expandable/collapsible hierarchical tree selector (`Space`, arrows, `e` / `c`).

- **Example:** [`examples/tree-prompt.ts`](examples/tree-prompt.ts) · **Tape:** [`assets/tapes/tree-prompt.tape`](assets/tapes/tree-prompt.tape)

![Tree Prompt](assets/media/tree-prompt.gif)

### Breadcrumb Search Prompt

Breadcrumb directory navigator with instant fuzzy search filtering inside the active folder.

- **Example:** [`examples/breadcrumb-search-prompt.ts`](examples/breadcrumb-search-prompt.ts) · **Tape:** [`assets/tapes/breadcrumb-search-prompt.tape`](assets/tapes/breadcrumb-search-prompt.tape)

![Breadcrumb Search Prompt](assets/media/breadcrumb-search-prompt.gif)

---

## Date, Time & Scheduling

### Calendar Prompt

Demonstrates all four modes: single date, single range, multiple ranges, and multiple single dates.

- **Example:** [`examples/calendar-prompt.ts`](examples/calendar-prompt.ts) · **Tape:** [`assets/tapes/calendar-prompt.tape`](assets/tapes/calendar-prompt.tape)

![Calendar Prompt](assets/media/calendar-prompt.gif)

### Time Prompt

Scroll-wheel style `12h`/`24h` time picker with configurable minute steps.

- **Example:** [`examples/time-prompt.ts`](examples/time-prompt.ts) · **Tape:** [`assets/tapes/time-prompt.tape`](assets/tapes/time-prompt.tape)

![Time Prompt](assets/media/time-prompt.gif)

### Cron Prompt

Interactive 5-field cron expression builder with live field labels and bounds clamping.

- **Example:** [`examples/cron-prompt.ts`](examples/cron-prompt.ts) · **Tape:** [`assets/tapes/cron-prompt.tape`](assets/tapes/cron-prompt.tape)

![Cron Prompt](assets/media/cron-prompt.gif)

### Schedule Prompt

Interactive Gantt-style timeline for shifting task start/end dates and scrolling horizons.

- **Example:** [`examples/schedule-prompt.ts`](examples/schedule-prompt.ts) · **Tape:** [`assets/tapes/schedule-prompt.tape`](assets/tapes/schedule-prompt.tape)

![Schedule Prompt](assets/media/schedule-prompt.gif)

---

## Data Visualization & Layouts

### Data Visualization Suite

Showcases `table`, `heatmap`, `kanban`, `schedule`, and freehand Braille `draw` canvas.

- **Example:** [`examples/data-visualization.ts`](examples/data-visualization.ts) · **Tape:** [`assets/tapes/data-visualization.tape`](assets/tapes/data-visualization.tape)

![Data Visualization Suite](assets/media/data-visualization.gif)

### Kanban Prompt

Multi-column task board supporting keyboard grab-and-drop across columns.

- **Example:** [`examples/kanban-prompt.ts`](examples/kanban-prompt.ts) · **Tape:** [`assets/tapes/kanban-prompt.tape`](assets/tapes/kanban-prompt.tape)

![Kanban Prompt](assets/media/kanban-prompt.gif)

### Grid Prompt

2D boolean matrix selector with cell toggles plus row (`r`), column (`c`), all (`a`), and invert (`i`) shortcuts.

- **Example:** [`examples/grid-prompt.ts`](examples/grid-prompt.ts) · **Tape:** [`assets/tapes/grid-prompt.tape`](assets/tapes/grid-prompt.tape)

![Grid Prompt](assets/media/grid-prompt.gif)

### Heatmap Prompt

2D intensity grid selector with custom colored legend characters and direct numeric input.

- **Example:** [`examples/heatmap-prompt.ts`](examples/heatmap-prompt.ts) · **Tape:** [`assets/tapes/heatmap-prompt.tape`](assets/tapes/heatmap-prompt.tape)

![Heatmap Prompt](assets/media/heatmap-prompt.gif)

### Map Prompt

Key-value editor with masked secret fields, row creation (`Ctrl+N` / `Down`), and duplicate-key validation.

- **Example:** [`examples/map-prompt.ts`](examples/map-prompt.ts) · **Tape:** [`assets/tapes/map-prompt.tape`](assets/tapes/map-prompt.tape)

![Map Prompt](assets/media/map-prompt.gif)

### Box Prompt

CSS box-model editor (`top`, `right`, `bottom`, `left`) with directional focus and `+`/`-` stepping.

- **Example:** [`examples/box-prompt.ts`](examples/box-prompt.ts) · **Tape:** [`assets/tapes/box-prompt.tape`](assets/tapes/box-prompt.tape)

![Box Prompt](assets/media/box-prompt.gif)

### Color Prompt

TrueColor RGB slider picker with live swatch preview and hex/RGB/HSL output.

- **Example:** [`examples/color-prompt.ts`](examples/color-prompt.ts) · **Tape:** [`assets/tapes/color-prompt.tape`](assets/tapes/color-prompt.tape)

![Color Prompt](assets/media/color-prompt.gif)

---

## Developer, Network & CLI Tools

### Code Prompt

Template-driven code editor with syntax highlighting across JSON, TOML, Env, CSV, Shell, and Properties.

- **Example:** [`examples/code-prompt.ts`](examples/code-prompt.ts) · **Tape:** [`assets/tapes/code-prompt.tape`](assets/tapes/code-prompt.tape)

![Code Prompt](assets/media/code-prompt.gif)

### Snippet Prompt

Inline templated snippet editor with `Tab` navigation across `${variable}` placeholders.

- **Example:** [`examples/snippet-prompt.ts`](examples/snippet-prompt.ts) · **Tape:** [`assets/tapes/snippet-prompt.tape`](assets/tapes/snippet-prompt.tape)

![Snippet Prompt](assets/media/snippet-prompt.gif)

### Regex Prompt

Real-time regular expression builder showing live pass/fail test case indicators.

- **Example:** [`examples/regex-prompt.ts`](examples/regex-prompt.ts) · **Tape:** [`assets/tapes/regex-prompt.tape`](assets/tapes/regex-prompt.tape)

![Regex Prompt](assets/media/regex-prompt.gif)

### SemVer Prompt

Semantic version bumper calculating next `Patch`, `Minor`, and `Major` releases.

- **Example:** [`examples/semver-prompt.ts`](examples/semver-prompt.ts) · **Tape:** [`assets/tapes/semver-prompt.tape`](assets/tapes/semver-prompt.tape)

![SemVer Prompt](assets/media/semver-prompt.gif)

### IP Prompt

Segmented IPv4 octet input with `0–255` bounds checking and automatic octet advance.

- **Example:** [`examples/ip-prompt.ts`](examples/ip-prompt.ts) · **Tape:** [`assets/tapes/ip-prompt.tape`](assets/tapes/ip-prompt.tape)

![IP Prompt](assets/media/ip-prompt.gif)

### Phone Prompt

International phone number input with live formatting masks, country fuzzy search, and strict length validation.

- **Example:** [`examples/phone-prompt.ts`](examples/phone-prompt.ts) · **Tape:** [`assets/tapes/phone-prompt.tape`](assets/tapes/phone-prompt.tape)

![Phone Prompt](assets/media/phone-prompt.gif)

### Connection String Wizard

Guided multi-step database URL builder supporting network databases (`postgres`, etc.) and local `sqlite` paths.

- **Example:** [`examples/connection-string-prompt.ts`](examples/connection-string-prompt.ts) · **Tape:** [`assets/tapes/connection-string-prompt.tape`](assets/tapes/connection-string-prompt.tape)

![Connection String Wizard](assets/media/connection-string-prompt.gif)

### cURL Builder Prompt

Single-view HTTP request builder with shell switching (`bash` / `powershell` / `cmd`), nested headers map, and JSON body editor.

- **Example:** [`examples/curl-prompt.ts`](examples/curl-prompt.ts) · **Tape:** [`assets/tapes/curl-prompt.tape`](assets/tapes/curl-prompt.tape)

![cURL Builder Prompt](assets/media/curl-prompt.gif)

### Exec Prompt

Shell command runner displaying live status, streaming log tail, error capture, and timeouts.

- **Example:** [`examples/exec-prompt.ts`](examples/exec-prompt.ts) · **Tape:** [`assets/tapes/exec-prompt.tape`](assets/tapes/exec-prompt.tape)

![Exec Prompt](assets/media/exec-prompt.gif)

---

## Gamified & Quizzes

### Slot Machine Prompt

Animated multi-row slot spinner with deceleration physics on stop.

- **Example:** [`examples/slot-prompt.ts`](examples/slot-prompt.ts) · **Tape:** [`assets/tapes/slot-prompt.tape`](assets/tapes/slot-prompt.tape)

![Slot Machine Prompt](assets/media/slot-prompt.gif)

### Rhythm Gauge Prompt

Timing challenge where stopping the oscillating needle inside the green zone scores `PERFECT!`.

- **Example:** [`examples/gauge-prompt.ts`](examples/gauge-prompt.ts) · **Tape:** [`assets/tapes/gauge-prompt.tape`](assets/tapes/gauge-prompt.tape)

![Rhythm Gauge Prompt](assets/media/gauge-prompt.gif)

### Spam Prompt

Key-mashing confirmation prompt with progress decay requiring rapid `Space` presses before `Enter`.

- **Example:** [`examples/spam-prompt.ts`](examples/spam-prompt.ts) · **Tape:** [`assets/tapes/spam-prompt.tape`](assets/tapes/spam-prompt.tape)

![Spam Prompt](assets/media/spam-prompt.gif)

### Quiz Select Prompt

Multiple-choice quiz that reveals correctness and an explanation before advancing.

- **Example:** [`examples/quiz-select-prompt.ts`](examples/quiz-select-prompt.ts) · **Tape:** [`assets/tapes/quiz-select-prompt.tape`](assets/tapes/quiz-select-prompt.tape)

![Quiz Select Prompt](assets/media/quiz-select-prompt.gif)

### Quiz Text Prompt

Free-text quiz supporting custom verification logic and post-answer explanation reveal.

- **Example:** [`examples/quiz-text-prompt.ts`](examples/quiz-text-prompt.ts) · **Tape:** [`assets/tapes/quiz-text-prompt.tape`](assets/tapes/quiz-text-prompt.tape)

![Quiz Text Prompt](assets/media/quiz-text-prompt.gif)

---

## Utilities, Workflows & Extensions

### Spinner Utility

Standalone loading indicator with success completion state.

- **Example:** [`examples/spinner.ts`](examples/spinner.ts) · **Tape:** [`assets/tapes/spinner.tape`](assets/tapes/spinner.tape)

![Spinner Utility](assets/media/spinner.gif)

### Wait Prompt

Countdown timer prompt that automatically proceeds when elapsed.

- **Example:** [`examples/wait-prompt.ts`](examples/wait-prompt.ts) · **Tape:** [`assets/tapes/wait-prompt.tape`](assets/tapes/wait-prompt.tape)

![Wait Prompt](assets/media/wait-prompt.gif)

### Task Runner

Concurrent spinners and progress bars with warnings, dynamic task insertion, and buffered console logs.

- **Example:** [`examples/task-runner.ts`](examples/task-runner.ts) · **Tape:** [`assets/tapes/task-runner.tape`](assets/tapes/task-runner.tape)

![Task Runner](assets/media/task-runner.gif)

### Pipeline Workflow Engine

Sequential workflow chaining `text`, conditional `stepIf` `number` & `text`, and `confirm` steps into a typed context.

- **Example:** [`examples/pipeline-demo.ts`](examples/pipeline-demo.ts) · **Tape:** [`assets/tapes/pipeline-demo.tape`](assets/tapes/pipeline-demo.tape)

![Pipeline Workflow Engine](assets/media/pipeline-demo.gif)

### Extension Registry (Custom Prompt)

Custom animated `ConfettiPrompt` subclass registered via `MepCLI.register()` and invoked with `MepCLI.prompt()`.

- **Example:** [`examples/extension-registry.ts`](examples/extension-registry.ts) · **Tape:** [`assets/tapes/extension-registry.tape`](assets/tapes/extension-registry.tape)

![Extension Registry (Custom Prompt)](assets/media/extension-registry.gif)
