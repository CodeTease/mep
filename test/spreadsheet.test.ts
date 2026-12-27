import { SpreadsheetPrompt } from "../src/prompts/spreadsheet";
import { stripAnsi } from "../src/utils";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

const RIGHT = "\u001b[C";

describe("SpreadsheetPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  const rendered = (): string =>
    stripAnsi(
      stdoutSpy.mock.calls.map((call) => String(call[0])).join(""),
    );

  const renderedSince = (index: number): string =>
    stripAnsi(
      stdoutSpy.mock.calls
        .slice(index)
        .map((call) => String(call[0]))
        .join(""),
    );

  it("renders a zero cell instead of a blank one", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "s",
      columns: [
        { name: "product", key: "product" },
        { name: "stock", key: "stock" },
      ],
      data: [{ product: "Apple", stock: 0 }],
    });

    const promise = prompt.run();
    await delay(10);

    const appleLine = rendered()
      .split("\n")
      .find((line) => line.includes("Apple"));
    expect(appleLine).toContain("0");

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
  });

  it("keeps a zero value across an edit-and-save cycle", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "s",
      columns: [
        { name: "product", key: "product" },
        { name: "stock", key: "stock" },
      ],
      data: [{ product: "Apple", stock: 0 }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(RIGHT); // cursor on stock
    await delay(10);
    sendKey("\r"); // edit, seeded with the current value
    await delay(10);
    sendKey("\r"); // save without changes
    await delay(10);
    sendKey("\x13");

    await expect(promise).resolves.toEqual([{ product: "Apple", stock: 0 }]);
  });

  it("keeps a false value across an edit-and-save cycle", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "s",
      columns: [
        { name: "product", key: "product" },
        { name: "active", key: "active" },
      ],
      data: [{ product: "Apple", active: false }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(RIGHT);
    await delay(10);
    sendKey("\r");
    await delay(10);
    sendKey("\r");
    await delay(10);
    sendKey("\x13");

    await expect(promise).resolves.toEqual([{ product: "Apple", active: false }]);
  });

  it("saves an edited zero cell as the typed text", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "s",
      columns: [{ name: "stock", key: "stock" }],
      data: [{ stock: 0 }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r"); // edit "0"
    await delay(10);
    sendKey("\x7f"); // clear
    sendKey("1");
    sendKey("2");
    await delay(10);
    sendKey("\r"); // save
    await delay(10);
    sendKey("\x13");

    await expect(promise).resolves.toEqual([{ stock: "12" }]);
  });

  it("keeps null and undefined cells blank", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "s",
      columns: [
        { name: "a", key: "a" },
        { name: "b", key: "b" },
      ],
      data: [{ a: null, b: undefined }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r"); // edit the blank cell
    await delay(10);
    sendKey("\r"); // save without typing
    await delay(10);
    sendKey(RIGHT);
    await delay(10);
    sendKey("\r");
    await delay(10);
    sendKey("\r");
    await delay(10);
    sendKey("\x13");

    await expect(promise).resolves.toEqual([{ a: "", b: "" }]);
  });

  it("starts editing with 's' instead of submitting in navigation mode", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "s",
      columns: [{ name: "name", key: "name" }],
      data: [{ name: "Apple" }],
    });

    let settled = false;
    const promise = prompt.run().then((res) => {
      settled = true;
      return res;
    });
    await delay(10);

    const beforePress = stdoutSpy.mock.calls.length;
    sendKey("s");
    await delay(10);

    expect(settled).toBe(false);
    const editFrame = renderedSince(beforePress);
    expect(editFrame).toContain("[EDIT]");
    expect(editFrame).toMatch(/1\s+s\s+/);
    expect(editFrame).toContain("Editing cell (1, name)");

    sendKey("t");
    sendKey("r");
    sendKey("a");
    sendKey("w");
    sendKey("b");
    sendKey("e");
    sendKey("r");
    sendKey("r");
    sendKey("y");
    await delay(10);
    sendKey("\r"); // save cell
    await delay(10);
    sendKey("\x13"); // Ctrl+S to Save & Exit

    await expect(promise).resolves.toEqual([{ name: "strawberry" }]);
  });

  it("allows saving a single 's' cell value", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [{ name: "name", key: "name" }],
      data: [{ name: "Apple" }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("s");
    await delay(10);
    sendKey("\r");
    await delay(10);
    sendKey("\x13");

    await expect(promise).resolves.toEqual([{ name: "s" }]);
  });

  it("allows typing values starting with 's' after navigating with Tab", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [
        { name: "first", key: "first" },
        { name: "second", key: "second" },
      ],
      data: [{ first: "one", second: "two" }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\t");
    await delay(10);
    sendKey("s");
    sendKey("i");
    sendKey("x");
    await delay(10);
    sendKey("\r");
    await delay(10);
    sendKey("\x13");

    await expect(promise).resolves.toEqual([{ first: "one", second: "six" }]);
  });

  it("ignores 's' on a non-editable column without exiting or entering edit mode", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [
        { name: "id", key: "id", editable: false },
        { name: "name", key: "name" },
      ],
      data: [{ id: 1, name: "Apple" }],
    });

    let settled = false;
    const promise = prompt.run().then((res) => {
      settled = true;
      return res;
    });
    await delay(10);

    const beforePress = stdoutSpy.mock.calls.length;
    sendKey("s");
    await delay(10);

    expect(settled).toBe(false);
    expect(renderedSince(beforePress)).not.toContain("[EDIT]");

    sendKey("\x13");
    await expect(promise).resolves.toEqual([{ id: 1, name: "Apple" }]);
  });

  it("cancels an edit started with 's' when pressing Esc", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [{ name: "name", key: "name" }],
      data: [{ name: "Apple" }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("s");
    sendKey("a");
    sendKey("l");
    sendKey("t");
    await delay(10);

    const beforeEsc = stdoutSpy.mock.calls.length;
    sendKey("\x1b");
    await delay(35); // InputParser waits 20ms to emit bare Escape

    expect(renderedSince(beforeEsc)).toContain("[NAV]");

    sendKey("\x13");
    await expect(promise).resolves.toEqual([{ name: "Apple" }]);
  });

  it("renders consistent hints in navigation and edit modes", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [{ name: "name", key: "name" }],
      data: [{ name: "Apple" }],
    });

    const promise = prompt.run();
    await delay(10);

    const navFrame = rendered();
    expect(navFrame).toContain("Enter/Type: Edit");
    expect(navFrame).toContain("Press Ctrl+S to Save & Exit");
    expect(navFrame).not.toContain("Press 's' or Enter to Save & Exit");

    const beforeEdit = stdoutSpy.mock.calls.length;
    sendKey("\r");
    await delay(10);

    const editFrame = renderedSince(beforeEdit);
    expect(editFrame).toContain("Editing cell (1, name). Press Enter to save, Esc to cancel.");
    expect(editFrame).not.toContain("Save & Exit");

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
  });

  it("ignores Backspace in navigation mode and Ctrl+S while editing a cell", async () => {
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [{ name: "name", key: "name" }],
      data: [{ name: "Apple" }],
    });

    const promise = prompt.run();
    await delay(10);

    const beforeBackspace = stdoutSpy.mock.calls.length;
    sendKey("\x7f");
    await delay(10);
    expect(renderedSince(beforeBackspace)).not.toContain("[EDIT]");

    sendKey("\r");
    await delay(10);
    sendKey("\x13"); // ignored in edit mode
    await delay(10);
    sendKey("\r"); // save cell
    await delay(10);
    sendKey("\x13"); // submit in nav mode

    await expect(promise).resolves.toEqual([{ name: "Apple" }]);
  });

  it("ignores Esc in navigation mode and submits untouched data on Ctrl+S", async () => {
    const data = [{ name: "Apple" }];
    const prompt = new SpreadsheetPrompt({
      message: "Sheet",
      columns: [{ name: "name", key: "name" }],
      data,
    });

    let settled = false;
    const promise = prompt.run().then((res) => {
      settled = true;
      return res;
    });
    await delay(10);

    sendKey("\x1b");
    await delay(35);
    expect(settled).toBe(false);

    sendKey("\x13");
    const result = await promise;
    expect(result).toEqual([{ name: "Apple" }]);
    expect(result[0]).not.toBe(data[0]);
  });
});
