import { GaugePrompt } from "../src/prompts/gauge";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("GaugePrompt", () => {
  let stdoutSpy: jest.SpyInstance;
  let output: string;

  const renderedOutput = () =>
    stdoutSpy.mock.calls.map((call) => String(call[0])).join("");

  beforeEach(() => {
    output = "";
    stdoutSpy = jest.spyOn(process.stdout, "write").mockImplementation(((chunk: unknown) => {
      output += String(chunk);
      return true;
    }) as never);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("cancels the pending submit timer when Ctrl+C is pressed after stopping", async () => {
    const baselineListeners = process.stdin.listenerCount("data");
    const promise = new GaugePrompt({ message: "Gauge" }).run();

    await delay(20);
    sendKey(" ");
    await delay(20);

    expect(renderedOutput()).toMatch(/PERFECT!|GOOD|MISS/);

    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
    expect(process.stdin.listenerCount("data")).toBe(baselineListeners);

    const writesAfterCancel = output.length;

    // Wait past the 800 ms submit delay to ensure the stale timer never fires.
    await delay(900);

    expect(output.length).toBe(writesAfterCancel);
  });

  it("cancels the render loop when Ctrl+C is pressed while running", async () => {
    const baselineListeners = process.stdin.listenerCount("data");
    const promise = new GaugePrompt({ message: "Gauge" }).run();

    await delay(50);
    sendKey("\u0003");
    await expect(promise).rejects.toThrow("User force closed");
    expect(process.stdin.listenerCount("data")).toBe(baselineListeners);

    const writesAfterCancel = output.length;

    await delay(100);

    expect(output.length).toBe(writesAfterCancel);
  });

  it("submits the result after the 800 ms delay when stopped with Space", async () => {
    const baselineListeners = process.stdin.listenerCount("data");
    const promise = new GaugePrompt({ message: "Gauge" }).run();

    await delay(20);
    sendKey(" ");
    await delay(20);

    let resolved = false;
    promise.then(() => {
      resolved = true;
    });
    await delay(100);
    expect(resolved).toBe(false);

    const result = await promise;

    expect(result).toMatch(/^(PERFECT!|GOOD|MISS)$/);
    expect(output).toContain(result);
    expect(process.stdin.listenerCount("data")).toBe(baselineListeners);
  });
});
