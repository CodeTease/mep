import * as api from "../src";
import { DialPrompt } from "../src/prompts/dial";
import type { DialOptions } from "../src/types";
import { stripAnsi } from "../src/utils";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

const RIGHT = "\u001b[C";
const LEFT = "\u001b[D";

describe("DialPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  const getOutput = () =>
    stripAnsi(stdoutSpy.mock.calls.map(([chunk]) => String(chunk)).join(""));

  const renderedValues = (message: string) =>
    [...getOutput().matchAll(new RegExp(`${message} ([^\\s\\x1b]+)`, "g"))].map(
      (match) => match[1],
    );

  const lastRenderedValue = (message: string) => {
    const values = renderedValues(message);
    return values[values.length - 1];
  };

  const runDial = async (options: DialOptions, keys: string[]) => {
    const prompt = new DialPrompt(options);
    const promise = prompt.run();
    await delay(10);
    for (const key of keys) {
      sendKey(key);
    }
    return promise;
  };

  it("exports DialPrompt from the package root", () => {
    expect(api.DialPrompt).toBe(DialPrompt);
  });

  it("rounds stepped values to match the displayed value", async () => {
    const result = await runDial(
      { message: "Dial", min: 0, max: 1, step: 0.1, initial: 0 },
      [RIGHT, RIGHT, RIGHT, "\r"],
    );

    expect(result).toBe(0.3);
    expect(lastRenderedValue("Dial")).toBe("0.3");
  });

  it("rounds negative stepped values without floating-point noise", async () => {
    const result = await runDial(
      { message: "Negative", min: -1, max: 0, step: 0.1, initial: 0 },
      [LEFT, LEFT, LEFT, "\r"],
    );

    expect(result).toBe(-0.3);
    expect(lastRenderedValue("Negative")).toBe("-0.3");
  });

  it("preserves steps below two decimal places", async () => {
    const result = await runDial(
      { message: "Fine", min: 0, max: 1, step: 0.001, initial: 0 },
      [RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, "\r"],
    );

    expect(result).toBe(0.005);
    expect(lastRenderedValue("Fine")).toBe("0.005");
  });

  it("does not round fractional steps up", async () => {
    const result = await runDial(
      { message: "Half", min: 0, max: 1, step: 0.005, initial: 0 },
      [RIGHT, "\r"],
    );

    expect(result).toBe(0.005);
    expect(lastRenderedValue("Half")).toBe("0.005");
  });

  it("renders and submits the initial value at its configured precision", async () => {
    const result = await runDial(
      { message: "Initial", min: 0, max: 1, step: 0.1, initial: 0.1234 },
      ["\r"],
    );

    expect(result).toBe(0.1234);
    expect(lastRenderedValue("Initial")).toBe("0.1234");
  });

  it("normalizes floating-point noise in the initial value", async () => {
    const result = await runDial(
      {
        message: "Noise",
        min: 0,
        max: 1,
        step: 0.1,
        initial: 0.30000000000000004,
      },
      ["\r"],
    );

    expect(result).toBe(0.3);
    expect(lastRenderedValue("Noise")).toBe("0.3");
  });

  it("clamps and updates against bounds with extra decimals", async () => {
    const result = await runDial(
      { message: "Bounds", min: 0.005, max: 0.015, step: 0.005, initial: 0 },
      [RIGHT, RIGHT, RIGHT, RIGHT, "\r"],
    );

    expect(result).toBe(0.015);
    expect(lastRenderedValue("Bounds")).toBe("0.015");
  });

  it("rounds values changed by mouse scrolling", async () => {
    const result = await runDial(
      { message: "Scroll", min: 0, max: 1, step: 0.1, initial: 0 },
      [
        "\u001b[<64;10;10M",
        "\u001b[<64;10;10M",
        "\u001b[<64;10;10M",
        "\u001b[<65;10;10M",
        "\r",
      ],
    );

    expect(result).toBe(0.2);
    expect(lastRenderedValue("Scroll")).toBe("0.2");
  });
});
