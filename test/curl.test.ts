import { CurlPrompt } from "../src/prompts/curl";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("CurlPrompt nested editors", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("should ignore a second Enter and keep a single stdin listener", async () => {
    const baseline = process.stdin.listenerCount("data");
    const prompt = new CurlPrompt({
      message: "curl",
      defaultHeaders: { Accept: "*/*" },
    });

    const promise = prompt.run();
    await delay(10);

    // Move from URL to HEADERS, then deliver two Enters in one chunk.
    sendKey("\t");
    sendKey("\r\r");
    await delay(10);

    // Only the nested header editor may subscribe to stdin.
    expect(process.stdin.listenerCount("data")).toBe(baseline + 1);

    // Close the nested editor, then move to METHOD and submit.
    sendKey("\r");
    await delay(10);
    expect(process.stdin.listenerCount("data")).toBe(baseline + 1);

    sendKey("\t");
    sendKey("\r");

    const result = await promise;
    expect(result.headers).toEqual({ Accept: "*/*" });
    expect(process.stdin.listenerCount("data")).toBe(baseline);
  });
});

// The prompt defaults to bash on POSIX and PowerShell on Windows.
const defaultShellBinary = process.platform === "win32" ? "curl.exe" : "curl";
const shellCyclesToCmd = process.platform === "win32" ? 1 : 2;

describe("CurlPrompt command generation", () => {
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
    stdoutSpy.mock.calls.map(([chunk]) => String(chunk)).join("");

  it("should omit the placeholder URL from the submitted command when empty", async () => {
    const prompt = new CurlPrompt({ message: "curl" });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r");
    const result = await promise;

    expect(result.url).toBe("");
    expect(result.command).toBe(`${defaultShellBinary} -X GET`);
  });

  it("should include a non-empty URL in the submitted command", async () => {
    const prompt = new CurlPrompt({
      message: "curl",
      defaultUrl: "https://example.com/api",
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\r");
    const result = await promise;

    expect(result.command).toBe(
      `${defaultShellBinary} -X GET 'https://example.com/api'`,
    );
  });

  it("should keep the placeholder in the CMD preview while omitting it from submission", async () => {
    const prompt = new CurlPrompt({ message: "curl" });

    const promise = prompt.run();
    await delay(10);

    // Leave the URL section so 's' cycles the shell, then switch to CMD.
    sendKey("\t");
    for (let i = 0; i < shellCyclesToCmd - 1; i++) {
      sendKey("s");
    }
    stdoutSpy.mockClear();
    sendKey("s");

    expect(getOutput()).toContain('"http://localhost..."');

    // Move from HEADERS to METHOD and submit.
    sendKey("\t");
    sendKey("\r");
    const result = await promise;

    expect(result.command).toBe("curl -X GET");
  });
});
