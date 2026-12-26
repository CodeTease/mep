import { FuzzySelectPrompt } from "../src/prompts/fuzzy";
import { FuzzyMultiColumnPrompt } from "../src/prompts/fuzzy-multi-column";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

const makeLargeChoices = () =>
  Array.from({ length: 1001 }, (_, index) => ({
    title: `item-${String(index).padStart(4, "0")}`,
    value: index,
  }));

const DEBOUNCE_WAIT = 220;

describe("FuzzySelectPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("cancels a pending debounced search when submitted", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new FuzzySelectPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a"); // Schedule a debounced search.
    sendKey("\r"); // Submit before the debounce fires.
    await expect(promise).resolves.toBe(0);
    expect(process.stdin.listenerCount("data")).toBe(baseline);

    stdoutSpy.mockClear();
    await delay(DEBOUNCE_WAIT);
    expect(stdoutSpy).not.toHaveBeenCalled();
  });

  it("cancels a pending debounced search on Ctrl+C", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new FuzzySelectPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a"); // Schedule a debounced search.
    sendKey("\u0003"); // Cancel before the debounce fires.
    await expect(promise).rejects.toThrow("User force closed");
    expect(process.stdin.listenerCount("data")).toBe(baseline);

    stdoutSpy.mockClear();
    await delay(DEBOUNCE_WAIT);
    expect(stdoutSpy).not.toHaveBeenCalled();
  });

  it("keeps the moved selection when backspace cancels the pending search", async () => {
    const prompt = new FuzzySelectPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a"); // Schedule a debounced search.
    sendKey("\x7f"); // Backspace triggers an immediate search.
    sendKey("\u001b[B"); // Move to the second choice.
    await delay(DEBOUNCE_WAIT);
    sendKey("\r");

    await expect(promise).resolves.toBe(1);
  });

  it("clears a no-match filter and restores the full list on Enter", async () => {
    const prompt = new FuzzySelectPrompt({
      message: "Fuzzy",
      choices: [
        { title: "apple", value: "apple" },
        { title: "banana", value: "banana" },
      ],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("z"); // No matches.
    await delay(10);
    sendKey("\r"); // Clears the filter.
    await delay(10);
    sendKey("\u001b[B"); // Move to the second choice in the restored list.
    await delay(10);
    sendKey("\r");

    await expect(promise).resolves.toBe("banana");
  });

  it("keeps the moved selection when Enter cancels a pending search", async () => {
    const prompt = new FuzzySelectPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("z"); // No matches; schedules a debounced search.
    await delay(DEBOUNCE_WAIT); // The filter now shows no results.
    sendKey("q"); // Schedules another debounced search.
    sendKey("\r"); // Clears the filter while that search is still pending.
    sendKey("\u001b[B"); // Move to the second choice in the restored list.
    await delay(DEBOUNCE_WAIT); // A stale debounced search would reset the selection here.
    sendKey("\r");

    await expect(promise).resolves.toBe(1);
  });
});

describe("FuzzyMultiColumnPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("cancels a pending debounced search when submitted", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new FuzzyMultiColumnPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
      cols: 2,
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a"); // Schedule a debounced search.
    sendKey("\r"); // Submit before the debounce fires.
    await expect(promise).resolves.toBe(0);
    expect(process.stdin.listenerCount("data")).toBe(baseline);

    stdoutSpy.mockClear();
    await delay(DEBOUNCE_WAIT);
    expect(stdoutSpy).not.toHaveBeenCalled();
  });

  it("cancels a pending debounced search on Ctrl+C", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new FuzzyMultiColumnPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
      cols: 2,
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a"); // Schedule a debounced search.
    sendKey("\u0003"); // Cancel before the debounce fires.
    await expect(promise).rejects.toThrow("User force closed");
    expect(process.stdin.listenerCount("data")).toBe(baseline);

    stdoutSpy.mockClear();
    await delay(DEBOUNCE_WAIT);
    expect(stdoutSpy).not.toHaveBeenCalled();
  });

  it("keeps the moved selection when backspace cancels the pending search", async () => {
    const prompt = new FuzzyMultiColumnPrompt({
      message: "Fuzzy",
      choices: makeLargeChoices(),
      cols: 2,
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("a"); // Schedule a debounced search.
    sendKey("\x7f"); // Backspace triggers an immediate search.
    sendKey("\u001b[C"); // Move to the second choice.
    await delay(DEBOUNCE_WAIT);
    sendKey("\r");

    await expect(promise).resolves.toBe(1);
  });
});
