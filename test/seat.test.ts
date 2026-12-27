import { SeatPrompt } from "../src/prompts/seat";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
  process.stdin.emit("data", Buffer.from(key));
};

const UP = "\u001b[A";
const DOWN = "\u001b[B";
const RIGHT = "\u001b[C";
const LEFT = "\u001b[D";

describe("SeatPrompt", () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it("reaches a diagonally offset seat in the next row (issue #134)", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["_A", "B_"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(DOWN);
    sendKey(LEFT);
    sendKey(DOWN);
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["B1"]);
  });

  it("moves to the nearest seat when moving down from a column over a trailing gap", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["AAA", "BB_"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(RIGHT); // A2
    sendKey(RIGHT); // A3
    sendKey(DOWN); // B2 (nearest seat on row B)
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["B2"]);
  });

  it("navigates across diagonally staggered rows both down and up", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["A__", "_B_", "__C"],
      multiple: true,
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(" "); // A1
    sendKey(DOWN); // B2
    sendKey(DOWN); // C3
    sendKey(" "); // C3
    sendKey(UP); // B2
    sendKey(" "); // B2
    sendKey(UP); // A1
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["A1", "C3", "B2"]);
  });

  it("handles ragged rows with different lengths", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["AAAA", "BB"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(RIGHT); // A2
    sendKey(RIGHT); // A3
    sendKey(RIGHT); // A4
    sendKey(DOWN); // B2 (clamped to nearest seat in shorter row)
    sendKey(LEFT); // B1
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["B1"]);
  });

  it("skips empty and all-gap rows while keeping column alignment", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["AA_AA", "_____", "", "BB BB"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(RIGHT); // A2
    sendKey(RIGHT); // A4 (skips '_')
    sendKey(DOWN); // D4 (skips '_____' and '')
    sendKey(RIGHT); // D5
    sendKey(LEFT); // D4
    sendKey(LEFT); // D2 (skips ' ')
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["D2"]);
  });

  it("navigates over occupied seats without selecting them and supports Tab/Shift+Tab", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["X_A", "B_X"],
      multiple: true,
    });

    const promise = prompt.run();
    await delay(10);

    // Cursor starts on first available seat: A3.
    sendKey(" "); // Select A3
    sendKey("\u001b[Z"); // Shift+Tab -> X (A1, occupied)
    sendKey(" "); // Ignored because occupied
    sendKey("\t"); // Tab -> A3
    sendKey(DOWN); // X (B3, occupied)
    sendKey(LEFT); // B1
    sendKey(" "); // Select B1
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["A3", "B1"]);
  });

  it("supports mouse scroll across offset rows", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["_A", "B_"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey("\u001b[<65;1;1M"); // Mouse scroll down -> B1
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["B1"]);
  });

  it("keeps horizontal movement within the current row and resolves ties deterministically", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["_A_", "B_B"],
    });

    const promise = prompt.run();
    await delay(10);

    // No seat to the left on row A; cursor stays on A2.
    sendKey(LEFT);
    sendKey(DOWN); // Equidistant B1 (x=0) and B3 (x=2) -> prefers B1
    sendKey(RIGHT); // Jumps over gap to B3
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["B3"]);
  });

  it("skips an all-gap row even when the next populated row is diagonally offset", async () => {
    const prompt = new SeatPrompt({
      message: "s",
      layout: ["A___", "____", "__B_"],
    });

    const promise = prompt.run();
    await delay(10);

    sendKey(DOWN); // Skips row 1 and lands on C3
    sendKey(" ");
    await delay(10);

    sendKey("\r");
    await expect(promise).resolves.toEqual(["C3"]);
  });

  it("handles empty and gap-only layouts safely", async () => {
    const emptyPrompt = new SeatPrompt({
      message: "s",
      layout: [],
    });

    const emptyPromise = emptyPrompt.run();
    await delay(10);
    sendKey(DOWN);
    sendKey(RIGHT);
    sendKey(" ");
    sendKey("\r");
    await expect(emptyPromise).resolves.toEqual([]);

    const gapsPrompt = new SeatPrompt({
      message: "s",
      layout: ["___", "   "],
    });

    const gapsPromise = gapsPrompt.run();
    await delay(10);
    sendKey(DOWN);
    sendKey(RIGHT);
    sendKey(" ");
    sendKey("\r");
    await expect(gapsPromise).resolves.toEqual([]);
  });
});
