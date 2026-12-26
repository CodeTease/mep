import { SnippetPrompt } from "../src/prompts/snippet";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("SnippetPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  const CURSOR_LEFT = "\x1b[1000D";

  /**
   * Reads the caret placement emitted by the most recent render: how many rows
   * the caret was moved up from the last frame row, and how many columns it was
   * moved right from the start of that row.
   */
  const readCaret = () => {
    const output = stdoutSpy.mock.calls
      .map((call) => String(call[0]))
      .join("");
    const leftIndex = output.lastIndexOf(CURSOR_LEFT);
    if (leftIndex === -1) return { up: 0, right: 0 };

    const upMatches = [
      ...output.slice(0, leftIndex).matchAll(/\x1b\[(\d+)A/g),
    ];
    const lastUp =
      upMatches.length > 0 ? Number(upMatches[upMatches.length - 1][1]) : 0;
    const rightMatch = /^\x1b\[(\d+)C/.exec(
      output.slice(leftIndex + CURSOR_LEFT.length),
    );

    return { up: lastUp, right: rightMatch ? Number(rightMatch[1]) : 0 };
  };

  it("should submit a template without placeholders instead of crashing on edit keys", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "hello",
    });

    const promise = prompt.run();
    await delay(10);

    // No variable token exists, so every editing/navigation key must be a no-op.
    sendKey("x");
    sendKey("\u0008"); // Backspace
    sendKey("\u001b[D"); // Left
    sendKey("\u001b[C"); // Right
    sendKey("\t"); // Tab
    sendKey("\u001b[Z"); // Shift+Tab
    await delay(10);

    sendKey("\r");
    const result = await promise;
    expect(result).toBe("hello");
  });

  it("should still edit templates with placeholders", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "const ${name} = 1;",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a");
    sendKey("b");
    await delay(10);

    sendKey("\r");
    const result = await promise;
    expect(result).toBe("const ab = 1;");
  });

  it("should keep pre-filled values and allow moving between placeholders", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "${a}-${b}",
      values: { a: "1", b: "2" },
    });

    const promise = prompt.run();
    await delay(10);

    // Cursor starts at the end of the first value.
    sendKey("0");
    sendKey("\t"); // Move to the second placeholder
    sendKey("3");
    await delay(10);

    sendKey("\r");
    const result = await promise;
    expect(result).toBe("10-23");
  });

  it("should keep the caret on a single-row template", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "const ${name} = 1;",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a");
    await delay(10);

    // Frame rows: message, snippet, hint. The caret belongs on the snippet
    // row, one row above the hint, after "const a".
    expect(readCaret()).toEqual({ up: 1, right: 7 });

    sendKey("\r");
    await expect(promise).resolves.toBe("const a = 1;");
  });

  it("should place the caret on the row of the focused variable in a multiline template", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "${type}: ${subject}\n\n${body}",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("f");
    await delay(10);

    // Frame rows: message, "${type}: ${subject}", "", "${body}", hint.
    // The first template row is three rows above the hint and the caret sits
    // after the typed "f".
    expect(readCaret()).toEqual({ up: 3, right: 1 });

    sendKey("\r");
    await expect(promise).resolves.toBe("f: \n\n");
  });

  it("should reset the caret column for variables on later template rows", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "name: ${first}\nnote: ${second}",
      values: { first: "ab" },
    });

    const promise = prompt.run();
    await delay(10);

    // First row, caret at the end of "name: ab".
    expect(readCaret()).toEqual({ up: 2, right: 8 });

    sendKey("\t"); // Focus the second variable
    await delay(10);

    // Second row, caret after "note: " instead of a flat offset from the
    // start of the template.
    expect(readCaret()).toEqual({ up: 1, right: 6 });

    sendKey("x");
    await delay(10);

    expect(readCaret()).toEqual({ up: 1, right: 7 });

    sendKey("\r");
    await expect(promise).resolves.toBe("name: ab\nnote: x");
  });

  it("should place the caret inside a pre-filled value that spans rows", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "body:\n${body}",
      values: { body: "one\ntwo" },
    });

    const promise = prompt.run();
    await delay(10);

    // Frame rows: message, "body:", "one", "two", hint. The caret ends on the
    // last value row, after "two".
    expect(readCaret()).toEqual({ up: 1, right: 3 });

    sendKey("\r");
    await expect(promise).resolves.toBe("body:\none\ntwo");
  });

  it("should measure the caret column in visible columns", async () => {
    const prompt = new SnippetPrompt({
      message: "Snippet",
      template: "${a} ${b}",
      values: { a: "\u65e5\u672c" },
    });

    const promise = prompt.run();
    await delay(10);

    // Two full-width characters take four columns.
    expect(readCaret()).toEqual({ up: 1, right: 4 });

    sendKey("\r");
    await expect(promise).resolves.toBe("\u65e5\u672c ");
  });
});
