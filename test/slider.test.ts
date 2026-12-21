import * as api from "../src";
import { SliderPrompt } from "../src/prompts/slider";
import { stripAnsi } from "../src/utils";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("SliderPrompt", () => {
  let stdoutSpy: jest.SpyInstance;
  let columns: PropertyDescriptor | undefined;

  beforeEach(() => {
    // Keep the full track visible even when the test runner has a narrow terminal.
    columns = Object.getOwnPropertyDescriptor(process.stdout, "columns");
    Object.defineProperty(process.stdout, "columns", {
      configurable: true,
      writable: true,
      value: 80,
    });
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
    if (columns) {
      Object.defineProperty(process.stdout, "columns", columns);
    } else {
      Reflect.deleteProperty(process.stdout, "columns");
    }
  });

  // Returns the rendered track (text between the brackets) of the first frame.
  // Anchoring on the message avoids the cursor-control sequences that
  // stripAnsi leaves behind (it only removes SGR codes).
  const renderedBar = () => {
    const output = stripAnsi(
      stdoutSpy.mock.calls.map((call) => String(call[0])).join(""),
    );
    const line = output.split("\n").find((entry) => entry.includes("? Slider"));
    if (!line) return "";
    const open = line.indexOf("[", line.indexOf("? Slider"));
    return line.slice(open + 1, line.indexOf("]", open));
  };

  it("exports SliderPrompt from the package root", () => {
    expect(api.SliderPrompt).toBe(SliderPrompt);
  });

  it.each([
    [100, 0, 10, 10, 20],
    [-50, 0, 10, 0, 0],
    [9, 5, 5, 5, 0],
    [0, -4, 4, 0, 10],
    [NaN, 3, 8, 3, 0],
    [-0, 0, 10, -0, 0],
    [1.5e308, -1e308, 1e308, 1e308, 20],
    [0, -1e308, 1e308, 0, 10],
  ])(
    "shows and submits the bounded initial value for %s in [%s, %s]",
    async (initial, min, max, expected, position) => {
      const prompt = new SliderPrompt({ message: "Slider", min, max, initial });
      const promise = prompt.run();
      await delay(10);

      const bar = renderedBar();
      sendKey("\r");

      await expect(promise).resolves.toBe(expected);
      expect(bar.indexOf("O")).toBe(position);
      expect(bar.split("O")).toHaveLength(2);
    },
  );

  it("moves left from the upper bound after clamping", async () => {
    const prompt = new SliderPrompt({
      message: "Slider",
      min: 0,
      max: 10,
      initial: 100,
      step: 2,
    });
    const promise = prompt.run();
    await delay(10);

    sendKey("\u001b[D");
    await delay(10);
    sendKey("\r");

    await expect(promise).resolves.toBe(8);
  });

  it("renders a handle when min equals max", async () => {
    const prompt = new SliderPrompt({ message: "Slider", min: 5, max: 5 });
    const promise = prompt.run();
    await delay(10);

    const bar = renderedBar();
    // The handle stays visible at the start even though the range is empty.
    expect(bar.indexOf("O")).toBe(0);
    // Exactly one handle is drawn.
    expect(bar.split("O")).toHaveLength(2);

    sendKey("\r");

    await expect(promise).resolves.toBe(5);
  });

  it("keeps the value fixed when min equals max", async () => {
    const prompt = new SliderPrompt({ message: "Slider", min: 5, max: 5 });
    const promise = prompt.run();
    await delay(10);

    sendKey("\u001b[C");
    await delay(10);
    sendKey("\u001b[D");
    await delay(10);
    sendKey("\r");

    await expect(promise).resolves.toBe(5);
  });

  it("positions the handle proportionally for a non-zero range", async () => {
    const prompt = new SliderPrompt({
      message: "Slider",
      min: 0,
      max: 10,
      initial: 5,
    });
    const promise = prompt.run();
    await delay(10);

    // 5 on a 0..10 range maps to the middle of the 20 character track.
    expect(renderedBar().indexOf("O")).toBe(10);

    sendKey("\r");

    await expect(promise).resolves.toBe(5);
  });
});
