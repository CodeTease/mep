import { MatchPrompt } from "../src/prompts/match";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("MatchPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("ignores Space on an empty source list", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: [],
      target: ["a"],
    });

    const promise = prompt.run();
    await delay(10);

    expect(() => sendKey(" ")).not.toThrow();
    await delay(10);

    sendKey("\r");
    expect(await promise).toEqual({});
  });

  it("ignores Space and vertical navigation on an empty target list", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: ["a"],
      target: [],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Pick the only source item.
    await delay(10);

    expect(() => sendKey(" ")).not.toThrow(); // Linking has no target.
    expect(() => sendKey("\u001b[B")).not.toThrow(); // Down
    expect(() => sendKey("\u001b[A")).not.toThrow(); // Up
    await delay(10);

    sendKey("\r");
    expect(await promise).toEqual({});
  });

  it("resolves with an empty result when both lists are empty", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: [],
      target: [],
    });

    const promise = prompt.run();
    await delay(10);

    expect(() => sendKey("\u001b[B")).not.toThrow();
    sendKey("\r");

    expect(await promise).toEqual({});
  });

  it("still links a picked source to a target", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: ["a"],
      target: ["x", "y"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Pick source "a".
    await delay(10);
    sendKey("\u001b[B"); // Move to target "y".
    await delay(10);
    sendKey(" "); // Link "a" -> "y".
    sendKey("\r");

    expect(await promise).toEqual({ a: ["y"] });
  });

  it("resolves multiple links in the order they were linked", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: ["a"],
      target: ["x", "y", "z"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Pick source "a".
    await delay(10);
    sendKey("\u001b[B"); // Move to target "y".
    await delay(10);
    sendKey(" "); // Link "a" -> "y".
    await delay(10);
    sendKey("\u001b[A"); // Move to target "x".
    await delay(10);
    sendKey(" "); // Link "a" -> "x".
    sendKey("\r");

    expect(await promise).toEqual({ a: ["y", "x"] });
  });

  it("uses the first target when target IDs are duplicated", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: ["a"],
      target: [
        { id: "dup", label: "First", value: "first" },
        { id: "dup", label: "Second", value: "second" },
      ],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Pick source "a".
    await delay(10);
    sendKey("\u001b[B"); // Move to the second target with the duplicate ID.
    await delay(10);
    sendKey(" "); // Link its ID.
    sendKey("\r");

    expect(await promise).toEqual({ a: ["first"] });
  });

  it("preserves a zero target value", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: ["a"],
      target: [{ id: "zero", label: "Zero", value: 0 }],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // Pick source "a".
    await delay(10);
    sendKey(" "); // Link "a" -> "zero".
    sendKey("\r");

    expect(await promise).toEqual({ a: [0] });
  });

  it("resolves a missing target ID to undefined", async () => {
    const prompt = new MatchPrompt({
      message: "Match",
      source: ["a"],
      target: ["x"],
    });
    (prompt as any).links.set("a", new Set(["missing"]));

    const promise = prompt.run();
    await delay(10);

    sendKey("\r");

    expect(await promise).toEqual({ a: [undefined] });
  });
});
