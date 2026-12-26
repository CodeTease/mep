import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ExecPrompt } from "../src/prompts/exec";

/**
 * Builds a cross-platform command that writes EARLY to stderr, exits with the
 * given code, and leaves a descendant that writes LATE to the same stderr pipe
 * after a delay.
 */
const createLateStderrRunner = (exitCode: number, delayMs: number) => {
  const dir = mkdtempSync(join(tmpdir(), "mep-exec-"));
  const writer = join(dir, "late-writer.cjs");
  const runner = join(dir, "runner.cjs");

  writeFileSync(
    writer,
    `setTimeout(() => process.stderr.write('LATE\\n'), ${delayMs});\n`,
  );
  writeFileSync(
    runner,
    [
      "const { spawn } = require('node:child_process');",
      "const path = require('node:path');",
      "spawn(process.execPath, [path.join(__dirname, 'late-writer.cjs')], {",
      "    stdio: ['ignore', 'inherit', 'inherit'],",
      "    detached: true,",
      "}).unref();",
      "process.stderr.write('EARLY\\n');",
      `process.exit(${exitCode});`,
      "",
    ].join("\n"),
  );

  return {
    command: `"${process.execPath}" "${runner}"`,
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
};

describe("ExecPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("resolves after a successful command", async () => {
    const prompt = new ExecPrompt({ message: "Run", command: "echo hello" });

    await expect(prompt.run()).resolves.toBeUndefined();
  });

  it("captures stderr written after the child exits", async () => {
    const { command, cleanup } = createLateStderrRunner(2, 200);

    try {
      const prompt = new ExecPrompt({ message: "Run", command });

      const error = await prompt.run().then(
        () => null,
        (reason) => reason as Error & {
          code: number;
          stdout: string;
          stderr: string;
        },
      );

      expect(error).toBeInstanceOf(Error);
      expect(error!.message).toContain("EARLY");
      expect(error!.message).toContain("LATE");
      expect(error!.stderr).toContain("EARLY");
      expect(error!.stderr).toContain("LATE");
      expect(error!.code).toBe(2);
    } finally {
      cleanup();
    }
  });

  it("reports the exit code when the command writes no stderr", async () => {
    const prompt = new ExecPrompt({ message: "Run", command: "exit 3" });

    const error = await prompt.run().then(
      () => null,
      (reason) => reason as Error & { code: number; stdout: string; stderr: string },
    );

    expect(error).toBeInstanceOf(Error);
    expect(error!.message).toContain("exit code 3");
    expect(error!.code).toBe(3);
    expect(error!.stdout).toBe("");
    expect(error!.stderr).toBe("");
  });

  it("settles once even when stderr drains after the error is reported", async () => {
    const { command, cleanup } = createLateStderrRunner(1, 100);

    try {
      let rejections = 0;
      const prompt = new ExecPrompt({ message: "Run", command });

      await prompt.run().catch(() => {
        rejections++;
      });

      await new Promise((resolve) => setTimeout(resolve, 250));
      expect(rejections).toBe(1);
    } finally {
      cleanup();
    }
  });
});
