import { QuizTextPrompt } from "../src/prompts/quiz-text";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("QuizTextPrompt", () => {
  let stdoutSpy: jest.SpyInstance;
  let output: string;

  beforeEach(() => {
    output = "";
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(((chunk: unknown) => {
        output += String(chunk);
        return true;
      }) as never);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("ignores repeated Enter presses while async verify is pending", async () => {
    const baseline = process.stdin.listenerCount("data");
    let verifyCalls = 0;
    const prompt = new QuizTextPrompt({
      message: "q",
      correctAnswer: "ok",
      verify: async (value) => {
        verifyCalls++;
        await delay(30);
        return value === "ok";
      },
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("ok");
    sendKey("\r");
    sendKey("\r");
    sendKey("\r");
    await delay(50);

    expect(verifyCalls).toBe(1);

    sendKey("\r");
    await expect(promise).resolves.toBe("ok");
    expect(verifyCalls).toBe(1);
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });

  it("ignores edits while async verify is pending", async () => {
    const baseline = process.stdin.listenerCount("data");
    let verifiedValue: string | undefined;
    const prompt = new QuizTextPrompt({
      message: "q",
      correctAnswer: "ok",
      verify: async (value) => {
        verifiedValue = value;
        await delay(30);
        return value === "ok";
      },
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("ok");
    sendKey("\r");
    sendKey("x");
    sendKey("\x7f");
    sendKey("z");
    await delay(50);

    sendKey("\r");
    await expect(promise).resolves.toBe("ok");
    expect(verifiedValue).toBe("ok");
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });

  it("does not render when async verify resolves after Ctrl+C", async () => {
    const baseline = process.stdin.listenerCount("data");
    let resolveVerify!: (value: boolean) => void;
    const prompt = new QuizTextPrompt({
      message: "q",
      correctAnswer: "ok",
      verify: () =>
        new Promise<boolean>((resolve) => {
          resolveVerify = resolve;
        }),
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("ok");
    sendKey("\r");
    await delay(10);

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
    expect(process.stdin.listenerCount("data")).toBe(baseline);

    const writesAfterCancel = output.length;
    resolveVerify(true);
    await delay(20);

    expect(output.length).toBe(writesAfterCancel);
  });

  it("does not render or verify when async validate resolves after Ctrl+C", async () => {
    const baseline = process.stdin.listenerCount("data");
    let resolveValidate!: (value: boolean) => void;
    let verifyCalls = 0;
    const prompt = new QuizTextPrompt({
      message: "q",
      correctAnswer: "ok",
      validate: () =>
        new Promise<boolean>((resolve) => {
          resolveValidate = resolve;
        }),
      verify: async () => {
        verifyCalls++;
        return true;
      },
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("ok");
    sendKey("\r");
    await delay(10);

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
    expect(process.stdin.listenerCount("data")).toBe(baseline);

    const writesAfterCancel = output.length;
    resolveValidate(true);
    await delay(20);

    expect(output.length).toBe(writesAfterCancel);
    expect(verifyCalls).toBe(0);
  });
});
