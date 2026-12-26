import { HeatmapPrompt } from "../src/prompts/heatmap";
import { stripAnsi } from "../src/utils";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("HeatmapPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  const renderedOutput = () =>
    stripAnsi(stdoutSpy.mock.calls.map((call) => String(call[0])).join(""));

  it("uses the first legend entry when values are duplicated", async () => {
    const prompt = new HeatmapPrompt({
      message: "Heatmap",
      rows: ["R1", "R2"],
      columns: ["C1", "C2"],
      legend: [
        { value: 1, char: "A", color: (str) => str },
        { value: 1, char: "B", color: (str) => str },
      ],
      initial: [
        [1, 1],
        [1, 1],
      ],
    });

    const promise = prompt.run();
    await delay(10);

    const output = renderedOutput();
    expect(output).toContain("[A]");
    expect(output).toContain(" A ");
    expect(output).not.toContain("[B]");
    expect(output).not.toContain(" B ");

    sendKey("\r");
    await expect(promise).resolves.toEqual([
      [1, 1],
      [1, 1],
    ]);
  });

  it("renders a question mark for values missing from the legend", async () => {
    const prompt = new HeatmapPrompt({
      message: "Heatmap",
      rows: ["R1"],
      columns: ["C1", "C2"],
      legend: [{ value: 0, char: "#", color: (str) => str }],
      initial: [[9, 0]],
    });

    const promise = prompt.run();
    await delay(10);

    const output = renderedOutput();
    expect(output).toContain("[?]");
    expect(output).toContain(" # ");

    sendKey("\r");
    await expect(promise).resolves.toEqual([[9, 0]]);
  });
});
