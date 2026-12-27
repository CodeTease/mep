import {
  Pipeline,
  PipelineValidationError,
  StepMetadata,
  PipelineExit,
} from "../src/pipeline";

describe("Pipeline", () => {
  it("should run steps sequentially and collect context", async () => {
    type Ctx = { a: string; b: number };
    const p = new Pipeline<Ctx>();
    p.step("a", async () => "hello");
    p.step("b", async () => 42);

    const result = await p.run();
    expect(result.a).toBe("hello");
    expect(result.b).toBe(42);
  });

  it("should support condition execution (stepIf)", async () => {
    type Ctx = { a: string; runB: boolean; b: number };
    const p = new Pipeline<Ctx>();
    p.step("runB", async () => false);
    p.stepIf(
      (ctx) => ctx.runB,
      "b",
      async () => 42,
    );
    p.step("a", async () => "always");

    const result = await p.run();
    expect(result.a).toBe("always");
    expect(result.b).toBeUndefined();
  });

  it("should allow anonymous steps that mutate the context directly or return partial context", async () => {
    type Ctx = { count: number; a: string };
    const p = new Pipeline<Ctx>();
    p.step(async () => {
      return { count: 10 }; // Return partial context
    });
    p.step(async (ctx) => {
      ctx.a = `count is ${ctx.count}`; // Mutate directly
    });

    const result = await p.run();
    expect(result.count).toBe(10);
    expect(result.a).toBe("count is 10");
  });

  describe("Early Exit", () => {
    it("should stop pipeline execution and return context when PipelineExit is returned", async () => {
      type Ctx = { a: number; b: number; c: number };
      const p = new Pipeline<Ctx>();
      p.step("a", async () => 1);
      p.step("b", async () => PipelineExit as any);
      p.step("c", async () => 3);

      const res = await p.run();
      expect(res.a).toBe(1);
      expect(res.b).toBeUndefined();
      expect(res.c).toBeUndefined();
    });

    it("should stop and return context for anonymous steps returning PipelineExit", async () => {
      type Ctx = { count: number };
      const p = new Pipeline<Ctx>();
      p.step(async () => ({ count: 1 }));
      p.step(async () => PipelineExit as any);
      p.step(async () => ({ count: 2 }));

      const res = await p.run();
      expect(res.count).toBe(1);
    });
  });

  describe("Sub-pipelines", () => {
    it("should allow a Pipeline instance as a step", async () => {
      type Ctx = { a: number; b: number; c: number };
      const main = new Pipeline<Ctx>();
      const sub = new Pipeline<Ctx>();

      sub.step("b", async () => 2);

      main.step("a", async () => 1);
      main.step(sub);
      main.step("c", async () => 3);

      const res = await main.run();
      expect(res.a).toBe(1);
      expect(res.b).toBe(2);
      expect(res.c).toBe(3);
    });

    it("should allow a Pipeline instance as a named step", async () => {
      type Ctx = { a: number; nested: { x: number } };
      const main = new Pipeline<Ctx>();
      const sub = new Pipeline<{ x: number }>();

      sub.step("x", async () => 42);

      main.step("nested", sub);

      const res = await main.run();
      expect(res.nested.x).toBe(42);
    });
  });

  describe("Validation Layer", () => {
    it("should pass if validate returns true", async () => {
      type Ctx = { age: number };
      const p = new Pipeline<Ctx>();
      p.step("age", async () => 20, {
        validate: (v) => v > 18,
      });

      const res = await p.run();
      expect(res.age).toBe(20);
    });

    it("should throw PipelineValidationError with step and context details if validate returns false", async () => {
      type Ctx = { a: number; age: number };
      const p = new Pipeline<Ctx>();
      p.step("a", async () => 1);
      p.step("age", async () => 15, {
        validate: (v) => v > 18,
      });

      let caughtErr: any;
      try {
        await p.run();
      } catch (err) {
        caughtErr = err;
      }
      expect(caughtErr).toBeInstanceOf(PipelineValidationError);
      expect(caughtErr.message).toBe(
        "Validation failed for step at index 1 (age)",
      );
      expect(caughtErr.step).toEqual({ index: 1, name: "age", type: "named" });
      expect(caughtErr.context).toEqual({ a: 1 });
    });

    it("should throw PipelineValidationError with string message if validate returns string", async () => {
      type Ctx = { age: number };
      const p = new Pipeline<Ctx>();
      p.step("age", async () => 15, {
        validate: (v) => (v > 18 ? true : "Age must be over 18"),
      });

      await expect(p.run()).rejects.toThrow(PipelineValidationError);
      await expect(p.run()).rejects.toThrow("Age must be over 18");
    });

    it("should duck-type Zod/Valibot safeParse implementation", async () => {
      type Ctx = { name: string };
      const p = new Pipeline<Ctx>();
      p.step("name", async () => 123 as any, {
        validate: {
          safeParse: (val: any) => {
            if (typeof val === "string") return { success: true, data: val };
            return { success: false, error: { message: "Expected string" } };
          },
        },
      });

      await expect(p.run()).rejects.toThrow(PipelineValidationError);
      await expect(p.run()).rejects.toThrow(
        "Validation failed: Expected string",
      );
    });

    it("should parse and update value on success with SafeParse", async () => {
      type Ctx = { num: number };
      const p = new Pipeline<Ctx>();
      p.step("num", async () => "42" as any, {
        validate: {
          safeParse: (val: any) => ({ success: true, data: Number(val) }), // updates val
        },
      });

      const res = await p.run();
      expect(res.num).toBe(42);
    });
  });

  describe("Transform Layer", () => {
    it("should transform data before setting into context", async () => {
      type Ctx = { cleanText: string };
      const p = new Pipeline<Ctx>();
      p.step("cleanText", async () => "  Hello World  ", {
        transform: (val) => val.trim().toLowerCase(),
      });

      const res = await p.run();
      expect(res.cleanText).toBe("hello world");
    });

    it("should transform then validate", async () => {
      type Ctx = { val: number };
      const p = new Pipeline<Ctx>();
      p.step("val", async () => "99" as any, {
        transform: (val) => Number(val),
        validate: (val) => typeof val === "number",
      });

      const res = await p.run();
      expect(res.val).toBe(99);
    });
  });

  describe("Event-Driven Hooks", () => {
    it("should trigger onStepStart and onStepComplete hooks", async () => {
      type Ctx = { a: string };
      const startMock = jest.fn();
      const completeMock = jest.fn();

      const p = new Pipeline<Ctx>({
        onStepStart: startMock,
        onStepComplete: completeMock,
      });

      p.step("a", async () => "test");
      await p.run();

      expect(startMock).toHaveBeenCalledTimes(1);
      expect(startMock).toHaveBeenCalledWith(
        expect.objectContaining({ index: 0, name: "a", type: "named" }),
        expect.any(Object),
      );

      expect(completeMock).toHaveBeenCalledTimes(1);
      expect(completeMock).toHaveBeenCalledWith(
        expect.objectContaining({ index: 0, name: "a", type: "named" }),
        expect.objectContaining({ a: "test" }),
      );
    });

    it("should trigger onError hook and rethrow", async () => {
      type Ctx = { a: string };
      const errorMock = jest.fn();
      const testErr = new Error("fail");

      const p = new Pipeline<Ctx>({
        onError: errorMock,
      });

      p.step("a", async () => {
        throw testErr;
      });

      await expect(p.run()).rejects.toThrow(testErr);

      expect(errorMock).toHaveBeenCalledTimes(1);
      expect(errorMock).toHaveBeenCalledWith(
        testErr,
        expect.objectContaining({ index: 0, name: "a" }),
        expect.any(Object),
      );
    });
  });

  describe("Timeout Limit", () => {
    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    it("should throw PipelineTimeoutError if step exceeds timeout", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
          return 1;
        },
        { timeout: 10 },
      );

      await expect(p.run()).rejects.toThrow("Step timed out after 10ms");
    });

    it("should succeed if step completes within timeout", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 10));
          return 1;
        },
        { timeout: 100 },
      );

      const res = await p.run();
      expect(res.a).toBe(1);
    });

    it("should clear the timeout timer once the step completes", async () => {
      jest.useFakeTimers();
      try {
        type Ctx = { a: number };
        const p = new Pipeline<Ctx>();
        p.step("a", async () => 1, { timeout: 60_000 });

        const res = await p.run();
        expect(res.a).toBe(1);
        // A leftover timer would keep the event loop alive until it fires.
        expect(jest.getTimerCount()).toBe(0);
      } finally {
        jest.useRealTimers();
      }
    });

    it("should clear the timeout timer when the step throws", async () => {
      jest.useFakeTimers();
      try {
        type Ctx = { a: number };
        const p = new Pipeline<Ctx>();
        p.step(
          "a",
          () => {
            throw new Error("sync failure");
          },
          { timeout: 60_000 },
        );

        await expect(p.run()).rejects.toThrow("sync failure");
        expect(jest.getTimerCount()).toBe(0);
      } finally {
        jest.useRealTimers();
      }
    });

    it("should not let a timed-out step write into the returned context", async () => {
      type Ctx = { a: string };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async (ctx) => {
          await delay(60);
          ctx.a = "LATE";
        },
        { timeout: 20, fallback: "fallback-value" },
      );

      const context = await p.run();
      expect(context.a).toBe("fallback-value");

      // The action keeps running after the timeout, but it must not change the
      // context that run() already returned.
      await delay(120);
      expect(context.a).toBe("fallback-value");
    });

    it("should not let a timed-out step overwrite a later step", async () => {
      type Ctx = { a: string };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async (ctx) => {
          await delay(60);
          ctx.a = "LATE";
        },
        { timeout: 20, fallback: "fallback-value" },
      );
      p.step("a", async () => "second-step");

      const context = await p.run();
      expect(context.a).toBe("second-step");

      await delay(120);
      expect(context.a).toBe("second-step");
    });

    it("should not let a timed-out anonymous step write into the returned context", async () => {
      type Ctx = { a?: string };
      const p = new Pipeline<Ctx>();
      p.step(
        async (ctx) => {
          await delay(60);
          ctx.a = "LATE";
          return { a: "LATE-RETURN" };
        },
        { timeout: 20, optional: true },
      );

      const context = await p.run();
      expect(context.a).toBeUndefined();

      await delay(120);
      expect(context.a).toBeUndefined();
    });

    it("should ignore writes made after a timed step has settled", async () => {
      type Ctx = { a: number; b?: number; c?: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async (ctx) => {
          // Detached work that keeps writing after the step has settled.
          void (async () => {
            await delay(60);
            ctx.a = 99;
            ctx.b = 99;
            Object.assign(ctx, { c: 99 });
            delete ctx.a;
          })();
          return 1;
        },
        { timeout: 1000 },
      );

      const context = await p.run();
      expect(context.a).toBe(1);

      await delay(120);
      expect(context.a).toBe(1);
      expect(context.b).toBeUndefined();
      expect(context.c).toBeUndefined();
    });

    it("should keep context writes made before a timed step settles", async () => {
      type Ctx = { a: number; b: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async (ctx) => {
          ctx.b = 2;
          await delay(10);
          ctx.b = 3;
          return 1;
        },
        { timeout: 1000 },
      );

      const res = await p.run();
      expect(res.a).toBe(1);
      expect(res.b).toBe(3);
    });

    it("should still run a nested pipeline inside a timed step", async () => {
      type Ctx = { a: number; nested: { x: number } };
      const main = new Pipeline<Ctx>();
      const sub = new Pipeline<{ x: number }>();

      sub.step("x", async () => 42);
      main.step("nested", sub, { timeout: 1000 });

      const res = await main.run();
      expect(res.nested.x).toBe(42);
    });

    it("should ignore a late prototype change", async () => {
      type Ctx = { a: string };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async (ctx) => {
          await delay(60);
          Object.setPrototypeOf(ctx, { inherited: "HIJACKED" });
        },
        { timeout: 20, fallback: "fallback-value" },
      );

      const context = await p.run();
      await delay(120);

      expect(context.a).toBe("fallback-value");
      expect(Object.getPrototypeOf(context)).toBe(Object.prototype);
      expect((context as any).inherited).toBeUndefined();
    });

    it("should ignore a late preventExtensions", async () => {
      type Ctx = { a: number };
      const results: { prevented?: boolean; errors: unknown[] } = { errors: [] };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async (ctx) => {
          void (async () => {
            await delay(60);
            try {
              results.prevented = Reflect.preventExtensions(ctx);
            } catch (err) {
              results.errors.push(err);
            }
          })();
          return 1;
        },
        { timeout: 1000 },
      );

      const context = await p.run();
      await delay(120);

      // Claiming success would break a Proxy invariant, so the guard reports the
      // dropped operation as failed instead of letting the engine throw.
      expect(results.errors).toEqual([]);
      expect(results.prevented).toBe(false);
      expect(Object.isExtensible(context)).toBe(true);
    });

    it("should drop late writes that a locked property cannot accept", async () => {
      type Ctx = { locked: number; open: number; plain: number; acc: number };
      const results: Record<string, unknown> = {};
      const errors: unknown[] = [];
      const p = new Pipeline<Ctx>();
      p.step(
        async (ctx) => {
          Object.defineProperty(ctx, "locked", { value: 1, writable: false, configurable: false, enumerable: true });
          Object.defineProperty(ctx, "open", { value: 1, writable: true, configurable: false, enumerable: true });
          Object.defineProperty(ctx, "acc", { get: () => 1, configurable: false, enumerable: true });

          void (async () => {
            await delay(60);
            // The Reflect forms report a failed operation instead of throwing, so
            // an engine invariant violation would show up in `errors`.
            try {
              results.setLockedDifferent = Reflect.set(ctx, "locked", 2);
              results.setLockedSame = Reflect.set(ctx, "locked", 1);
              results.setAccessor = Reflect.set(ctx, "acc", 2);
              results.deleteNonConfigurable = Reflect.deleteProperty(ctx, "open");
              results.defineIncompatible = Reflect.defineProperty(ctx, "locked", { value: 2 });
              results.defineNonConfigurable = Reflect.defineProperty(ctx, "plain", {
                value: 2,
                configurable: false,
              });
              results.defineReadOnly = Reflect.defineProperty(ctx, "open", { writable: false });
            } catch (err) {
              errors.push(err);
            }
          })();

          return undefined;
        },
        { timeout: 1000 },
      );

      const context = await p.run({ plain: 1 });
      await delay(120);

      expect(errors).toEqual([]);
      expect(results.setLockedDifferent).toBe(false);
      expect(results.setLockedSame).toBe(true);
      expect(results.setAccessor).toBe(false);
      expect(results.deleteNonConfigurable).toBe(false);
      expect(results.defineIncompatible).toBe(false);
      expect(results.defineNonConfigurable).toBe(false);
      expect(results.defineReadOnly).toBe(false);

      expect(context.locked).toBe(1);
      expect(context.open).toBe(1);
      expect(context.plain).toBe(1);
      expect(context.acc).toBe(1);
      expect(Object.getOwnPropertyDescriptor(context, "locked")?.configurable).toBe(false);
      expect(Object.getOwnPropertyDescriptor(context, "open")?.writable).toBe(true);
    });

    it("should drop late writes that a non-extensible context cannot accept", async () => {
      type Ctx = { existing: number; late?: number };
      const results: Record<string, unknown> = {};
      const errors: unknown[] = [];
      const p = new Pipeline<Ctx>();
      p.step(
        async (ctx) => {
          Object.preventExtensions(ctx);

          void (async () => {
            await delay(60);
            try {
              results.setNew = Reflect.set(ctx, "late", 2);
              results.defineNew = Reflect.defineProperty(ctx, "late", { value: 2 });
              results.deleteExisting = Reflect.deleteProperty(ctx, "existing");
              results.setPrototypeOf = Reflect.setPrototypeOf(ctx, { hijacked: true });
              results.preventExtensions = Reflect.preventExtensions(ctx);
            } catch (err) {
              errors.push(err);
            }
          })();

          return undefined;
        },
        { timeout: 1000 },
      );

      const context = await p.run({ existing: 1 });
      await delay(120);

      expect(errors).toEqual([]);
      // The `set` invariants only cover own properties, so a dropped write of a
      // new key can still be reported as successful.
      expect(results.setNew).toBe(true);
      expect(results.defineNew).toBe(false);
      // `existing` is configurable, and a raw object would allow deleting it
      // from a non-extensible object, but the `[[Delete]]` invariants forbid a
      // trap from reporting that as successful.
      expect(results.deleteExisting).toBe(false);
      expect(results.setPrototypeOf).toBe(false);
      expect(results.preventExtensions).toBe(true);

      expect(context.existing).toBe(1);
      expect(context.late).toBeUndefined();
      expect(Object.isExtensible(context)).toBe(false);
      expect(Object.getPrototypeOf(context)).toBe(Object.prototype);
    });

    it("should report a dropped delete of a configurable property on a non-extensible context as failed", async () => {
      type Ctx = { existing: number };
      const results: { deleted?: boolean; errors: unknown[] } = { errors: [] };
      const p = new Pipeline<Ctx>();
      p.step(
        async (ctx) => {
          Object.preventExtensions(ctx);

          void (async () => {
            await delay(60);
            try {
              results.deleted = Reflect.deleteProperty(ctx, "existing");
            } catch (err) {
              results.errors.push(err);
            }
          })();

          return undefined;
        },
        { timeout: 1000 },
      );

      const context = await p.run({ existing: 1 });
      await delay(120);

      // Reporting success would break a `[[Delete]]` invariant ("a property
      // cannot be reported as deleted if it exists as an own property of the
      // target and the target is non-extensible") and make the engine throw.
      expect(results.errors).toEqual([]);
      expect(results.deleted).toBe(false);
      expect(Object.getOwnPropertyDescriptor(context, "existing")?.configurable).toBe(true);
      expect(Object.isExtensible(context)).toBe(false);
      expect(context.existing).toBe(1);
    });

    it("should keep prototype and extensibility changes made before a timed step settles", async () => {
      const proto = { inherited: "from-proto" };
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>();
      p.step(
        async (ctx) => {
          Object.setPrototypeOf(ctx, proto);
          Object.preventExtensions(ctx);
          return undefined;
        },
        { timeout: 1000 },
      );

      const context = await p.run({ a: 1 });

      expect(Object.getPrototypeOf(context)).toBe(proto);
      expect(Object.isExtensible(context)).toBe(false);
      expect((context as any).inherited).toBe("from-proto");
    });
  });

  describe("Local Error Handling", () => {
    it("should execute onError if a step throws", async () => {
      type Ctx = { a: number };
      const onError = jest.fn();
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async () => {
          throw new Error("fail");
        },
        { onError },
      );

      await expect(p.run()).rejects.toThrow("fail");
      expect(onError).toHaveBeenCalledTimes(1);
    });

    it("should assign fallback if provided and swallow error", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async () => {
          throw new Error("fail");
        },
        { fallback: 42 },
      );

      const res = await p.run();
      expect(res.a).toBe(42);
    });

    it("should call fallback function if provided", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async () => {
          throw new Error("fail");
        },
        {
          fallback: async (err: unknown) =>
            (err as Error).message === "fail" ? 99 : 0,
        },
      );

      const res = await p.run();
      expect(res.a).toBe(99);
    });

    it("should pass error to options.onError if step.onError does not swallow it and no fallback exists", async () => {
      type Ctx = { a: number };
      const globalOnError = jest.fn();
      const p = new Pipeline<Ctx>({ onError: globalOnError });
      p.step("a", async () => {
        throw new Error("fail");
      });

      await expect(p.run()).rejects.toThrow("fail");
      expect(globalOnError).toHaveBeenCalledTimes(1);
    });
  });

  describe("Optional Feature", () => {
    it("should assign undefined if optional is true and step throws", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>();
      p.step(
        "a",
        async () => {
          throw new Error("fail");
        },
        { optional: true },
      );

      const res = await p.run();
      expect(res.a).toBeUndefined();
    });
  });

  describe("Abort Signal", () => {
    it("should abort pipeline if signal is aborted initially", async () => {
      const controller = new AbortController();
      controller.abort();
      const p = new Pipeline<{ a: number }>({ signal: controller.signal });
      p.step("a", async () => 1);

      await expect(p.run()).rejects.toThrow("Pipeline aborted");
    });

    it("should abort mid-pipeline", async () => {
      const controller = new AbortController();
      type Ctx = { a: number; b: number; c: number };
      const p = new Pipeline<Ctx>({ signal: controller.signal });
      p.step("a", async () => 1);
      p.step("b", async () => {
        controller.abort();
        return 2;
      });
      p.step("c", async () => 3);

      await expect(p.run()).rejects.toThrow("Pipeline aborted");
    });
  });

  describe("Global Hooks", () => {
    it("should trigger onPipelineStart and onPipelineComplete", async () => {
      const startMock = jest.fn();
      const completeMock = jest.fn();
      const p = new Pipeline<{ a: number }>({
        onPipelineStart: startMock,
        onPipelineComplete: completeMock,
      });

      p.step("a", async () => 1);
      await p.run();

      expect(startMock).toHaveBeenCalledTimes(1);
      expect(completeMock).toHaveBeenCalledTimes(1);
    });

    it("should not trigger onPipelineComplete if pipeline throws", async () => {
      const completeMock = jest.fn();
      const p = new Pipeline<{ a: number }>({
        onPipelineComplete: completeMock,
      });

      p.step("a", async () => {
        throw new Error("fail");
      });
      await expect(p.run()).rejects.toThrow("fail");

      expect(completeMock).not.toHaveBeenCalled();
    });

    it("should preserve the original pipeline error if onPipelineComplete throws", async () => {
      const completeMock = jest.fn(async () => {
        throw new Error("hook failure");
      });
      const p = new Pipeline<{ a: number }>({
        onPipelineComplete: completeMock,
      });

      p.step("a", async () => {
        throw new Error("original failure");
      });
      await expect(p.run()).rejects.toThrow("original failure");

      expect(completeMock).not.toHaveBeenCalled();
    });

    it("should not trigger onPipelineComplete if pipeline is aborted", async () => {
      const controller = new AbortController();
      const completeMock = jest.fn();
      const p = new Pipeline<{ a: number }>({
        onPipelineComplete: completeMock,
        signal: controller.signal,
      });

      controller.abort();
      p.step("a", async () => 1);
      await expect(p.run()).rejects.toThrow("Pipeline aborted");

      expect(completeMock).not.toHaveBeenCalled();
    });
  });

  describe("Final Validation", () => {
    it("should validate final context successfully", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>({
        validate: (ctx) => ctx.a > 0,
      });
      p.step("a", async () => 1);

      const res = await p.run();
      expect(res.a).toBe(1);
    });

    it("should throw if final context validation fails", async () => {
      type Ctx = { a: number };
      const p = new Pipeline<Ctx>({
        validate: (ctx: any) => ctx.a > 10,
      });
      p.step("a", async () => 1);

      await expect(p.run()).rejects.toThrow("Final validation failed");
    });
  });
});
