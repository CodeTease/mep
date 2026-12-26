import { MultiSelectPrompt } from "../src/prompts/multi-select";
import { stripAnsi } from "../src/utils";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("MultiSelectPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("filters choices case-insensitively and toggles the matching original choice", async () => {
    const prompt = new MultiSelectPrompt({
      message: "Pick",
      choices: [
        { title: "Apple", value: "apple" },
        { title: "Banana", value: "banana" },
        { title: "Apricot", value: "apricot" },
      ],
    });

    const promise = prompt.run();
    await delay(10);

    stdoutSpy.mockClear();
    sendKey("BAN");
    await delay(10);

    const output = stripAnsi(
      stdoutSpy.mock.calls.map((call) => String(call[0])).join(""),
    );
    expect(output).toContain("Filter: BAN");
    expect(output).toContain("Banana");
    expect(output).not.toContain("Apple");
    expect(output).not.toContain("Apricot");

    sendKey(" "); // Toggle the filtered choice at its original index.
    await delay(10);
    sendKey("\r");

    expect(await promise).toEqual(["banana"]);
  });

  it("keeps hidden selections and submits in original choice order", async () => {
    const prompt = new MultiSelectPrompt({
      message: "Pick",
      choices: [
        { title: "Alpha", value: "alpha", selected: true },
        { title: "Beta", value: "beta" },
        { title: "Gamma", value: "gamma", selected: true },
      ],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("bet");
    await delay(10);
    sendKey(" "); // Select the only filtered choice.
    await delay(10);
    sendKey("\r");

    expect(await promise).toEqual(["alpha", "beta", "gamma"]);
  });

  it("selects only the visible matching choices with Ctrl+A", async () => {
    const prompt = new MultiSelectPrompt({
      message: "Pick",
      choices: [
        { title: "one", value: 1 },
        { title: "two", value: 2 },
        { title: "three", value: 3 },
      ],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("t");
    await delay(10);
    sendKey("\x01"); // Select all visible matches.
    await delay(10);
    sendKey("\r");

    expect(await promise).toEqual([2, 3]);
  });
});
