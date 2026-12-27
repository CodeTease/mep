# Rich UI Prompts

These prompts offer advanced user interface components for complex interactions.

## Kanban

The `kanban` prompt allows moving items between columns (e.g., Todo -> Doing -> Done).

```typescript
const board = await MepCLI.kanban({
  message: "Update Status",
  columns: [
    { id: "todo", title: "To Do", items: [{ id: "1", title: "Task A" }] },
    { id: "done", title: "Done", items: [] },
  ],
});
```

Columns may be empty. Grabbing an empty column and pressing `Left`/`Right` only moves the cursor, so the returned columns never contain `undefined` entries.

Press `Space` to grab or drop the item under the cursor, use the arrow keys to move it, and press `Enter` to submit the final board.

## Rating

The `rating` prompt allows users to give a score (star rating).

```typescript
const stars = await MepCLI.rating({
  message: "Rate this library",
  min: 1,
  max: 5,
  char: "⭐",
});
```

## Slider

Use the arrow keys or scroll the mouse wheel to change the value of a `slider`.

```typescript
const volume = await MepCLI.slider({
  message: "Set Volume",
  min: 0,
  max: 100,
  step: 5,
  initial: 50,
});
```

The handle starts at `initial`. Values outside the range start at the nearest endpoint. Omitting `initial` or passing `NaN` starts the slider at `min`. Press Enter to accept that starting value.

If `min` and `max` are equal, the slider renders the handle at the start of the track.

## Range

The `range` prompt selects a start and end value (two handles).

```typescript
const priceFilter = await MepCLI.range({
  message: "Price Range",
  min: 0,
  max: 1000,
  unit: "$",
});
// Returns: [100, 500]
```

## Transfer

The `transfer` prompt allows moving items between two lists (Source/Target). `Tab` switches the active list, `Space` moves the highlighted item, `a` moves everything to the target and `r` moves everything back to the source.

```typescript
const assigned = await MepCLI.transfer({
  message: "Assign Users",
  source: ["Alice", "Bob", "Charlie"],
  target: ["Dave"], // Already assigned
});
```

Either side may be empty. The cursor of each list is kept within its items, so `Space` always moves the highlighted item and does nothing while the active list is empty.

## Form

The `form` prompt collects multiple fields in a single view. Use `Up`/`Down` or `Shift+Tab`/`Tab` to move between fields, and `Enter` to validate the current field and advance (or submit from the last field). If you need to sequentially ask users for input step-by-step, see the [Pipeline Workflow Engine](../features/pipelines.md) documentation.

```typescript
const user = await MepCLI.form({
  message: "Register User",
  fields: [
    { name: "first", message: "First Name" },
    { name: "last", message: "Last Name" },
    { name: "email", message: "Email" },
  ],
});
```

If a field `validate` function throws, the thrown message is shown as that field's error instead of rejecting the prompt, including when the validator is called again during final submission.

An empty `fields` array is allowed: the form renders without any fields and pressing `Enter` resolves to `{}`.

## Map

The `map` prompt is a Key-Value editor.

```typescript
const env = await MepCLI.map({
  message: "Environment Variables",
  initial: {
    NODE_ENV: "development",
    PORT: "3000",
  },
});
```

## Seat

The `seat` prompt allows selecting seats from a visual layout (e.g., cinema, airplane).

Arrow keys skip gaps (`_` and spaces) and move vertically to the nearest seat in the next row that has seats, so diagonally offset or ragged rows remain reachable.

```typescript
const seats = await MepCLI.seat({
  message: "Choose your seats",
  rows: ["A", "B", "C"],
  cols: ["1", "2", "3", "4"],
  unavailable: ["A1", "B2"],
});
```

## Pattern

The `pattern` prompt implements an Android-style unlock pattern.

```typescript
const code = await MepCLI.pattern({
  message: "Draw unlock pattern",
  rows: 3,
  cols: 3,
});
```

## Dial

The `dial` prompt simulates a rotary dial for selecting values. Displayed and submitted values are rounded to the decimal precision used by `min`, `max`, `step`, and `initial`.

```typescript
const frequency = await MepCLI.dial({
  message: "Tune Radio",
  min: 88,
  max: 108,
});
```

## Draw

The `draw` prompt provides a canvas for drawing pixel art or signatures.

```typescript
const signature = await MepCLI.draw({
  message: "Sign here",
  width: 20,
  height: 10,
});
```

## Match

The `match` prompt asks users to connect items from two lists (e.g., Country -> Capital).

```typescript
const pairs = await MepCLI.match({
  message: "Match Pairs",
  source: ["France", "Germany"],
  target: ["Berlin", "Paris"],
});
// Returns: { France: ["Paris"], Germany: ["Berlin"] }
```

Press `Space` to pick a source item, move to a target, and press `Space` again to link or
unlink the pair. `Enter` submits, resolving to a record of source IDs mapped to the linked
target values; sources without links are omitted.

An empty `source` or `target` list is allowed. In that case the pick and link actions are
no-ops, navigation stays inside the available list, and submitting resolves to `{}`.

## Shortcut

The `shortcut` prompt records a keyboard combination (e.g., Ctrl+S).

```typescript
const key = await MepCLI.shortcut({
  message: "Press a shortcut to bind",
});
// Returns: { name: 's', ctrl: true, meta: false, ... }
```

## Quiz Text

The `quizText` prompt asks a text question and validates the answer.

```typescript
const answer = await MepCLI.quizText({
  message: "What is 2 + 2?",
  correctAnswer: "4",
});
```

## Box

The `box` prompt allows editing the top, right, bottom, and left values of a box model.

```typescript
const margin = await MepCLI.box({
  message: "Set Margins",
  initial: { top: 10, right: 20, bottom: 10, left: 20 },
});
```

## Related

- [Data Visualization](./data-visualization.md)
- [Event Handling](../features/events.md)
