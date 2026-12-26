import { QuizSelectPrompt } from "../src/prompts/quiz-select";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("QuizSelectPrompt", () => {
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

  it("reveals the correct answer even when the active filter excludes it", async () => {
    const prompt = new QuizSelectPrompt({
      message: "q",
      choices: [
        { title: "Paris", value: "paris" },
        { title: "Rome", value: "rome" },
        { title: "London", value: "london" },
      ],
      correctValue: "london",
    });

    const promise = prompt.run();
    await delay(10);

    // Filter down to Rome only, then answer.
    sendKey("r");
    sendKey("o");
    await delay(10);

    output = "";
    sendKey("\r");
    await delay(10);

    expect(output).toContain("Rome");
    expect(output).toContain("(Your Answer)");
    expect(output).toContain("London");
    expect(output).toContain("(Correct)");

    sendKey("\r");
    await expect(promise).resolves.toBe("rome");
  });

  it("submits the value picked before reveal, not a filtered position", async () => {
    const prompt = new QuizSelectPrompt({
      message: "q",
      choices: [
        { title: "Paris", value: "paris" },
        { title: "Rome", value: "rome" },
        { title: "London", value: "london" },
      ],
      correctValue: "london",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("o"); // Matches Rome (filtered position 0) and London (filtered position 1)
    sendKey("\u001b[B"); // Down to the second filtered match
    await delay(10);

    sendKey("\r"); // Reveal
    await delay(10);
    sendKey("\r"); // Submit

    await expect(promise).resolves.toBe("london");
  });

  it("keeps already matching filters working and marks the correct answer", async () => {
    const prompt = new QuizSelectPrompt({
      message: "q",
      choices: [
        { title: "Paris", value: "paris" },
        { title: "Rome", value: "rome" },
        { title: "London", value: "london" },
      ],
      correctValue: "paris",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r"); // Answer the first choice, which is correct
    await delay(10);

    expect(output).toContain("Paris");
    expect(output).not.toContain("(Correct)");

    sendKey("\r");
    await expect(promise).resolves.toBe("paris");
  });

  it("ignores typing and navigation once revealed", async () => {
    const prompt = new QuizSelectPrompt({
      message: "q",
      choices: [
        { title: "Paris", value: "paris" },
        { title: "Rome", value: "rome" },
      ],
      correctValue: "paris",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r"); // Answer Paris (correct) and reveal
    await delay(10);

    output = "";
    sendKey("r");
    sendKey("\u001b[B");
    sendKey("\u0008");
    await delay(10);

    expect(output).toBe("");

    sendKey("\r");
    await expect(promise).resolves.toBe("paris");
  });

  it("shows both answers when they are further apart than one page", async () => {
    const choices = Array.from({ length: 12 }, (_, index) => ({
      title: `Choice ${index}`,
      value: `choice-${index}`,
    }));

    const prompt = new QuizSelectPrompt({
      message: "q",
      choices,
      correctValue: "choice-11",
    });

    const promise = prompt.run();
    await delay(10);

    output = "";
    sendKey("\r"); // Answer Choice 0, correct answer is Choice 11
    await delay(10);

    expect(output).toContain("Choice 0");
    expect(output).toContain("(Your Answer)");
    expect(output).toContain("Choice 11");
    expect(output).toContain("(Correct)");

    sendKey("\r");
    await expect(promise).resolves.toBe("choice-0");
  });

  it("keeps paginating the revealed view when both answers fit in one page", async () => {
    const choices = Array.from({ length: 12 }, (_, index) => ({
      title: `Choice ${index}`,
      value: `choice-${index}`,
    }));

    const prompt = new QuizSelectPrompt({
      message: "q",
      choices,
      correctValue: "choice-1",
    });

    const promise = prompt.run();
    await delay(10);

    output = "";
    sendKey("\r"); // Answer Choice 0, correct answer is Choice 1
    await delay(10);

    expect(output).toContain("Choice 0");
    expect(output).toContain("Choice 1");
    expect(output).toContain("(Correct)");
    expect(output).not.toContain("Choice 11");

    sendKey("\r");
    await expect(promise).resolves.toBe("choice-0");
  });

  it("renders separators from the full list without marking them", async () => {
    const prompt = new QuizSelectPrompt({
      message: "q",
      choices: [
        { title: "Paris", value: "paris" },
        { separator: true, text: "-- cities --" },
        { title: "London", value: "london" },
      ],
      correctValue: "london",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("p"); // Filter hides the separator and London
    await delay(10);

    output = "";
    sendKey("\r");
    await delay(10);

    expect(output).toContain("-- cities --");
    expect(output).toContain("London");
    expect(output).toContain("(Correct)");

    sendKey("\r");
    await expect(promise).resolves.toBe("paris");
  });
});
