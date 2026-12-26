import { ANSI } from "../src/ansi";
import { PatternPrompt } from "../src/prompts/pattern";
import { theme } from "../src/theme";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

// SGR mouse: ESC [ < b ; x ; y M (press/motion) or m (release).
const motion = (x: number, y: number) => `\x1b[<35;${x};${y}M`;
const dragMotion = (x: number, y: number) => `\x1b[<32;${x};${y}M`;
const press = (x: number, y: number) => `\x1b[<0;${x};${y}M`;
const release = (x: number, y: number) => `\x1b[<0;${x};${y}m`;

const state = (prompt: PatternPrompt) =>
  prompt as unknown as { isDragging: boolean; path: number[] };

describe("PatternPrompt mouse drawing", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("collects a path when the drag starts after mouse motion", async () => {
    const prompt = new PatternPrompt({ message: "Pattern" });

    const promise = prompt.run();
    await delay(10);

    sendKey(motion(10, 5));
    await delay(10);
    sendKey(press(10, 5));
    await delay(10);

    expect(state(prompt).isDragging).toBe(true);

    sendKey(dragMotion(14, 5));
    await delay(10);
    sendKey(release(14, 5));

    await expect(promise).resolves.toEqual([0, 1]);
    expect(state(prompt).path).toEqual([0, 1]);
  });

  it("still collects a path when the drag starts without prior motion", async () => {
    const prompt = new PatternPrompt({ message: "Pattern" });

    const promise = prompt.run();
    await delay(10);

    sendKey(press(10, 5));
    await delay(10);
    sendKey(dragMotion(14, 5));
    await delay(10);
    sendKey(release(14, 5));

    await expect(promise).resolves.toEqual([0, 1]);
  });

  it("does not start a drag on motion events alone", async () => {
    const prompt = new PatternPrompt({ message: "Pattern" });

    const promise = prompt.run();
    await delay(10);

    sendKey(motion(10, 5));
    sendKey(motion(14, 5));
    sendKey(dragMotion(14, 9));
    await delay(10);

    expect(state(prompt).isDragging).toBe(false);
    expect(state(prompt).path).toEqual([]);

    // A subsequent press must still start a fresh drag. The motions above
    // moved the cursor to row 1, column 1.
    sendKey(press(14, 9));
    await delay(10);

    expect(state(prompt).isDragging).toBe(true);
    expect(state(prompt).path).toEqual([4]);

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
  });
});

describe("PatternPrompt rendering", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("renders selected nodes, the last node, and connection lines", async () => {
    const prompt = new PatternPrompt({
      message: "Pattern",
      rows: 2,
      cols: 3,
      nodeChar: "#",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Select 0.
    await delay(10);
    sendKey("\u001b[C"); // Right to 1.
    await delay(10);
    sendKey(" "); // Select 1.
    await delay(10);
    sendKey("\u001b[B"); // Down to 4.
    await delay(10);
    sendKey(" "); // Select 4.
    await delay(10);
    sendKey("\u001b[D"); // Move the cursor away from the last node.
    await delay(10);

    const frame = ((prompt as any).lastRenderLines as string[]).join("\n");
    expect(frame).toContain(`${theme.main}#${ANSI.RESET}`);
    expect(frame).toContain(`${theme.success}#${ANSI.RESET}`);
    expect(frame).toContain(`${theme.main}─${ANSI.RESET}`);
    expect(frame).toContain(`${theme.muted}○${ANSI.RESET}`);

    sendKey("\r");
    await expect(promise).resolves.toEqual([0, 1, 4]);
  });

  it("updates the last-node highlight when backspace shortens the path", async () => {
    const prompt = new PatternPrompt({
      message: "Pattern",
      rows: 1,
      cols: 3,
      nodeChar: "#",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Select 0.
    await delay(10);
    sendKey("\u001b[C"); // Right to 1.
    await delay(10);
    sendKey(" "); // Select 1.
    await delay(10);
    sendKey("\u001b[C"); // Right to 2.
    await delay(10);
    sendKey(" "); // Select 2.
    await delay(10);
    sendKey("\x7f"); // Remove 2 from the path.
    await delay(10);

    const frame = ((prompt as any).lastRenderLines as string[]).join("\n");
    expect(frame).toContain(`${theme.main}#${ANSI.RESET}`);
    expect(frame).toContain(`${theme.success}#${ANSI.RESET}`);

    const dash = `${theme.main}─${ANSI.RESET}`;
    expect(frame.split(dash).length - 1).toBe(3);

    sendKey("\r");
    await expect(promise).resolves.toEqual([0, 1]);
  });
});
