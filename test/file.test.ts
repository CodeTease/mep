import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { FilePrompt } from "../src/prompts/file";
import { stripAnsi } from "../src/utils";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

describe("FilePrompt autocomplete", () => {
  let stdoutSpy: jest.SpyInstance;
  let root: string;
  let writes: string[];

  beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), "mep-file-"));
    await fs.mkdir(path.join(root, "Docs"));
    await fs.writeFile(path.join(root, "Report.txt"), "report");
    await fs.writeFile(path.join(root, "notes.txt"), "notes");
    await fs.writeFile(path.join(root, "data.json"), "{}");

    writes = [];
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(((chunk: unknown) => {
        writes.push(String(chunk));
        return true;
      }) as never);
  });

  afterEach(async () => {
    stdoutSpy.mockRestore();
    await fs.rm(root, { recursive: true, force: true });
  });

  const renderedOutput = () => stripAnsi(writes.join(""));

  it("lists only directories with trailing separators in directories-only mode", async () => {
    const prompt = new FilePrompt({
      message: "File",
      basePath: root + path.sep,
      onlyDirectories: true,
    });

    const promise = prompt.run();
    await delay(10);

    const output = renderedOutput();
    expect(output).toContain(`Docs${path.sep}`);
    expect(output).not.toContain("Report.txt");
    expect(output).not.toContain("notes.txt");
    expect(output).not.toContain("data.json");

    sendKey("\r");
    await expect(promise).resolves.toBe(root + path.sep);
  });

  it("filters files by extension while keeping directories", async () => {
    const prompt = new FilePrompt({
      message: "File",
      basePath: root + path.sep,
      extensions: [".txt"],
    });

    const promise = prompt.run();
    await delay(10);

    const output = renderedOutput();
    expect(output).toContain(`Docs${path.sep}`);
    expect(output).toContain("Report.txt");
    expect(output).toContain("notes.txt");
    expect(output).not.toContain("data.json");

    sendKey("\r");
    await expect(promise).resolves.toBe(root + path.sep);
  });

  it("matches a mixed-case prefix and completes the original filename case", async () => {
    const prompt = new FilePrompt({
      message: "File",
      basePath: path.join(root, "rEp"),
    });

    const promise = prompt.run();
    await delay(10);

    const output = renderedOutput();
    expect(output).toContain("Report.txt");
    expect(output).not.toContain("Docs");
    expect(output).not.toContain("notes.txt");
    expect(output).not.toContain("data.json");

    sendKey("\t");
    await delay(10);
    sendKey("\r");
    await expect(promise).resolves.toBe(path.join(root, "Report.txt"));
  });
});
