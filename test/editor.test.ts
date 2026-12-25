import { EditorPrompt } from "../src/prompts/editor";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("EditorPrompt without a TTY", () => {
  let stdoutSpy: jest.SpyInstance;
  let output: string;
  const originalIsTTY = process.stdin.isTTY;
  const originalSetRawMode = process.stdin.setRawMode;

  beforeEach(() => {
    output = "";
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(((chunk: unknown) => {
        output += String(chunk);
        return true;
      }) as never);

    // Simulate piped/redirected stdin, as in CI and tests.
    Object.defineProperty(process.stdin, "isTTY", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(process.stdin, "setRawMode", {
      value: undefined,
      configurable: true,
    });
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
    Object.defineProperty(process.stdin, "isTTY", {
      value: originalIsTTY,
      configurable: true,
    });
    Object.defineProperty(process.stdin, "setRawMode", {
      value: originalSetRawMode,
      configurable: true,
    });
  });

  it("rejects with a clear error instead of throwing from the keypress handler", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new EditorPrompt({ message: "x" });

    const promise = prompt.run();
    await delay(10);

    expect(() => sendKey("\r")).not.toThrow();

    await expect(promise).rejects.toThrow("Cannot launch editor: stdin is not a TTY");
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });

  it("settles the auto-launch path instead of hanging", async () => {
    const prompt = new EditorPrompt({
      message: "x",
      waitUserInput: false,
      initial: "draft",
    });

    await expect(prompt.run()).rejects.toThrow("Cannot launch editor: stdin is not a TTY");
  });

  it("keeps a second Enter from launching the editor twice", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new EditorPrompt({ message: "x" });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r\r");

    await expect(promise).rejects.toThrow("Cannot launch editor: stdin is not a TTY");
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });

  it("does not launch twice when Enter is pressed during the auto-launch delay", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new EditorPrompt({
      message: "x",
      waitUserInput: false,
      initial: "draft",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r");
    await expect(promise).rejects.toThrow("Cannot launch editor: stdin is not a TTY");

    const outputLengthAfterCancel = output.length;

    // Wait past the 50 ms auto-launch delay; the stale timer must not run again.
    await delay(80);

    expect(output.length).toBe(outputLengthAfterCancel);
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });

  it("does not auto-launch after Ctrl+C during the auto-launch delay", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new EditorPrompt({
      message: "x",
      waitUserInput: false,
      initial: "draft",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");

    const outputLengthAfterCancel = output.length;

    // Wait past the 50 ms auto-launch delay to ensure the timer was cleared.
    await delay(80);

    expect(output.length).toBe(outputLengthAfterCancel);
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });
});
