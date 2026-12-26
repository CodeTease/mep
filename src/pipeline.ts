import type { TaskRunner } from './tasks';

export const PipelineExit = Symbol.for('PipelineExit');

export type PipelineAction<Ctx, T> = (
    context: Ctx,
    tasks?: TaskRunner,
) => Promise<T | typeof PipelineExit> | T | typeof PipelineExit;
export type PipelineCondition<Ctx> = (context: Readonly<Ctx>) => boolean;

export interface ValidationSchema {
    parse?: (data: any) => any;
    safeParse?: (data: any) => {
        success: boolean;
        error?: any;
        issues?: any;
        data?: any;
    };
}

export type Validator = ((value: any) => boolean | string | Promise<boolean | string>) | ValidationSchema;
export type Transformer<Ctx> = (value: any, context: Readonly<Ctx>) => any | Promise<any>;

export interface PipelineStep<Ctx> extends StepConfig<Ctx> {
    name?: keyof Ctx;
    action: PipelineAction<Ctx, any>;
    condition?: PipelineCondition<Ctx>;
}

export interface StepConfig<Ctx> {
    validate?: Validator;
    transform?: Transformer<Ctx>;
    onError?: (error: unknown, context: Readonly<Ctx>) => void | Promise<void>;
    fallback?: any | ((error: unknown, context: Readonly<Ctx>) => any | Promise<any>);
    optional?: boolean;
    timeout?: number;
}

export interface StepMetadata {
    index: number;
    name?: string;
    type: 'named' | 'anonymous';
}

export interface PipelineOptions<Ctx> {
    onStepStart?: (meta: StepMetadata, context: Readonly<Ctx>) => void | Promise<void>;
    onStepComplete?: (meta: StepMetadata, context: Readonly<Ctx>) => void | Promise<void>;
    onError?: (error: unknown, meta: StepMetadata, context: Readonly<Ctx>) => void | Promise<void>;
    validate?: Validator;
    onPipelineStart?: (context: Readonly<Ctx>) => void | Promise<void>;
    onPipelineComplete?: (context: Readonly<Ctx>) => void | Promise<void>;
    signal?: AbortSignal;
}

export class PipelineValidationError<Ctx = any> extends Error {
    public step?: StepMetadata;
    public context?: Ctx;

    constructor(message: string, step?: StepMetadata, context?: Ctx) {
        super(message);
        this.name = 'PipelineValidationError';
        this.step = step;
        this.context = context;
    }
}

export class PipelineTimeoutError<Ctx = any> extends Error {
    public step?: StepMetadata;
    public context?: Ctx;

    constructor(message: string, step?: StepMetadata, context?: Ctx) {
        super(message);
        this.name = 'PipelineTimeoutError';
        this.step = step;
        this.context = context;
    }
}

export class PipelineAbortError extends Error {
    constructor(message: string = 'Pipeline aborted') {
        super(message);
        this.name = 'PipelineAbortError';
    }
}

/**
 * Wraps the live context in a proxy that stops accepting writes once the step
 * that received it has settled.
 *
 * Racing a step against its timeout only stops waiting for the action, it cannot
 * cancel the work behind it. A slow action therefore keeps running after the
 * timeout already rejected, and handing it the live context lets it overwrite
 * values (such as a `fallback`) in the object that `run()` finalized and
 * returned. Late writes are silently ignored instead of throwing, so an action
 * that is already detached from the pipeline cannot produce an unhandled
 * rejection.
 *
 * The guard is shallow: it covers writes made through the context itself
 * (assignment, `Object.assign`, `defineProperty`, `delete`). Objects reached
 * through the context are still shared by reference.
 */
function guardContextWrites<Ctx extends Record<string, any>>(context: Ctx): { context: Ctx; settle: () => void } {
    let settled = false;

    const guarded = new Proxy(context, {
        set(target, key, value) {
            if (settled) {
                return true;
            }
            return Reflect.set(target, key, value);
        },
        deleteProperty(target, key) {
            if (settled) {
                return true;
            }
            return Reflect.deleteProperty(target, key);
        },
        defineProperty(target, key, descriptor) {
            if (settled) {
                return true;
            }
            return Reflect.defineProperty(target, key, descriptor);
        },
    });

    return {
        context: guarded,
        settle: () => {
            settled = true;
        },
    };
}

/**
 * Pipeline (Workflow Engine)
 *
 * Implements a sequential workflow where steps are executed one by one,
 * accumulating results into a Context object.
 *
 * Philosophy: Enter-and-Forget (EAF), Zero-Dependency, Method Chaining.
 */
export class Pipeline<Ctx extends Record<string, any> = Record<string, any>> {
    private steps: PipelineStep<Ctx>[] = [];
    private options: PipelineOptions<Ctx>;

    constructor(options?: PipelineOptions<Ctx>) {
        this.options = options || {};
    }

    /**
     * Adds a named step to the pipeline. The result of the action is stored in the context under the given name.
     */
    public step<K extends keyof Ctx>(
        name: K,
        action: PipelineAction<Ctx, Ctx[K]> | Pipeline<any>,
        config?: StepConfig<Ctx>,
    ): this;
    /**
     * Adds an anonymous step to the pipeline. The action can mutate the context directly or return a partial context to merge in.
     */
    public step(action: PipelineAction<Ctx, undefined | Partial<Ctx>> | Pipeline<any>, config?: StepConfig<Ctx>): this;
    public step(
        nameOrAction: keyof Ctx | PipelineAction<Ctx, any> | Pipeline<any>,
        actionOrConfig?: PipelineAction<Ctx, any> | Pipeline<any> | StepConfig<Ctx>,
        config?: StepConfig<Ctx>,
    ): this {
        if (typeof nameOrAction === 'function' || nameOrAction instanceof Pipeline) {
            const action =
                nameOrAction instanceof Pipeline
                    ? (ctx: Ctx, tasks?: TaskRunner) => nameOrAction.run(ctx, tasks)
                    : nameOrAction;
            this.steps.push({
                action: action as PipelineAction<Ctx, any>,
                ...((actionOrConfig as StepConfig<Ctx>) || {}),
            });
        } else {
            const action =
                actionOrConfig instanceof Pipeline
                    ? (ctx: Ctx, tasks?: TaskRunner) => actionOrConfig.run(ctx, tasks)
                    : (actionOrConfig as PipelineAction<Ctx, any>);
            this.steps.push({
                name: nameOrAction as keyof Ctx,
                action: action,
                ...(config || {}),
            });
        }
        return this;
    }

    /**
     * Adds a conditional named step to the pipeline.
     */
    public stepIf<K extends keyof Ctx>(
        condition: PipelineCondition<Ctx>,
        name: K,
        action: PipelineAction<Ctx, Ctx[K]> | Pipeline<any>,
        config?: StepConfig<Ctx>,
    ): this;
    /**
     * Adds a conditional anonymous step to the pipeline.
     */
    public stepIf(
        condition: PipelineCondition<Ctx>,
        action: PipelineAction<Ctx, undefined | Partial<Ctx>> | Pipeline<any>,
        config?: StepConfig<Ctx>,
    ): this;
    public stepIf(
        condition: PipelineCondition<Ctx>,
        nameOrAction: keyof Ctx | PipelineAction<Ctx, any> | Pipeline<any>,
        actionOrConfig?: PipelineAction<Ctx, any> | Pipeline<any> | StepConfig<Ctx>,
        config?: StepConfig<Ctx>,
    ): this {
        if (typeof nameOrAction === 'function' || nameOrAction instanceof Pipeline) {
            const action =
                nameOrAction instanceof Pipeline
                    ? (ctx: Ctx, tasks?: TaskRunner) => nameOrAction.run(ctx, tasks)
                    : nameOrAction;
            this.steps.push({
                condition,
                action: action as PipelineAction<Ctx, any>,
                ...((actionOrConfig as StepConfig<Ctx>) || {}),
            });
        } else {
            const action =
                actionOrConfig instanceof Pipeline
                    ? (ctx: Ctx, tasks?: TaskRunner) => actionOrConfig.run(ctx, tasks)
                    : (actionOrConfig as PipelineAction<Ctx, any>);
            this.steps.push({
                condition,
                name: nameOrAction as keyof Ctx,
                action: action,
                ...(config || {}),
            });
        }
        return this;
    }

    /**
     * Executes the pipeline steps sequentially.
     * @param initialContext Optional initial context.
     * @param tasks Optional TaskRunner instance to pass to steps.
     */
    public async run(initialContext: Partial<Ctx> = {}, tasks?: TaskRunner): Promise<Ctx> {
        const context: Ctx = { ...initialContext } as Ctx;

        if (this.options.onPipelineStart) {
            await this.options.onPipelineStart({ ...context });
        }

        for (let i = 0; i < this.steps.length; i++) {
            if (this.options.signal?.aborted) {
                throw new PipelineAbortError();
            }

            const step = this.steps[i];
            const meta: StepMetadata = {
                index: i,
                name: step.name as string | undefined,
                type: step.name ? 'named' : 'anonymous',
            };

            if (step.condition && !step.condition(context)) {
                continue;
            }

            if (this.options.onStepStart) {
                await this.options.onStepStart(meta, { ...context });
            }

            try {
                let result: any;
                if (step.timeout && step.timeout > 0) {
                    let timer: ReturnType<typeof setTimeout> | undefined;
                    // A timed-out action keeps running, so it must not be able to
                    // write into the context that `run()` is about to return.
                    const guarded = guardContextWrites(context);
                    const timeoutPromise = new Promise<never>((_, reject) => {
                        timer = setTimeout(() => {
                            reject(new PipelineTimeoutError(`Step timed out after ${step.timeout}ms`, meta, context));
                        }, step.timeout);
                    });
                    try {
                        result = await Promise.race([step.action(guarded.context, tasks), timeoutPromise]);
                    } finally {
                        // The step settled (it completed, threw, or timed out), so any
                        // further write from the action is dropped.
                        guarded.settle();
                        // Clear the timer so it cannot keep the event loop alive after
                        // the step settles (or throws) before the timeout elapses.
                        if (timer !== undefined) {
                            clearTimeout(timer);
                        }
                    }
                } else {
                    result = await step.action(context, tasks);
                }

                if (result === PipelineExit) {
                    break;
                }

                if (!step.name) {
                    // Anonymous action
                    if (result && typeof result === 'object' && !Array.isArray(result)) {
                        Object.assign(context, result);
                    }
                } else {
                    // Named action
                    if (step.transform) {
                        result = await step.transform(result, { ...context });
                    }

                    if (step.validate) {
                        const validator = step.validate;
                        if (typeof validator === 'function') {
                            const valid = await validator(result);
                            if (valid === false) {
                                throw new PipelineValidationError(
                                    `Validation failed for step at index ${i} (${String(step.name)})`,
                                    meta,
                                    context,
                                );
                            }
                            if (typeof valid === 'string') {
                                throw new PipelineValidationError(valid, meta, context);
                            }
                        } else if (typeof validator === 'object') {
                            if (typeof validator.safeParse === 'function') {
                                const res = validator.safeParse(result);
                                if (!res.success) {
                                    const errorMsg =
                                        res.error?.message || res.issues?.[0]?.message || 'Schema validation failed';
                                    throw new PipelineValidationError(`Validation failed: ${errorMsg}`, meta, context);
                                }
                                result = res.data !== undefined ? res.data : result;
                            } else if (typeof validator.parse === 'function') {
                                try {
                                    const parsed = validator.parse(result);
                                    result = parsed !== undefined ? parsed : result;
                                } catch (err: any) {
                                    throw new PipelineValidationError(
                                        `Validation failed: ${err.message || 'Schema parsing error'}`,
                                        meta,
                                        context,
                                    );
                                }
                            }
                        }
                    }

                    context[step.name] = result;
                }

                if (this.options.onStepComplete) {
                    await this.options.onStepComplete(meta, { ...context });
                }
            } catch (err) {
                let handled = false;

                if (step.onError) {
                    await step.onError(err, { ...context });
                }

                if ('fallback' in step) {
                    const fallbackValue =
                        typeof step.fallback === 'function' ? await step.fallback(err, { ...context }) : step.fallback;
                    if (step.name) {
                        context[step.name] = fallbackValue;
                    }
                    handled = true;
                } else if (step.optional) {
                    if (step.name) {
                        context[step.name] = undefined as any;
                    }
                    handled = true;
                }

                if (!handled) {
                    if (this.options.onError) {
                        await this.options.onError(err, meta, { ...context });
                    }
                    throw err;
                }
            }
        }

        if (this.options.validate) {
            const validator = this.options.validate;
            if (typeof validator === 'function') {
                const valid = await validator(context);
                if (valid === false) {
                    throw new PipelineValidationError(`Final validation failed`);
                }
                if (typeof valid === 'string') {
                    throw new PipelineValidationError(valid);
                }
            } else if (typeof validator === 'object') {
                if (typeof validator.safeParse === 'function') {
                    const res = validator.safeParse(context);
                    if (!res.success) {
                        const errorMsg = res.error?.message || res.issues?.[0]?.message || 'Schema validation failed';
                        throw new PipelineValidationError(`Final validation failed: ${errorMsg}`);
                    }
                    Object.assign(context, res.data !== undefined ? res.data : context);
                } else if (typeof validator.parse === 'function') {
                    try {
                        const parsed = validator.parse(context);
                        Object.assign(context, parsed !== undefined ? parsed : context);
                    } catch (err: any) {
                        throw new PipelineValidationError(
                            `Final validation failed: ${err.message || 'Schema parsing error'}`,
                        );
                    }
                }
            }
        }

        if (this.options.onPipelineComplete) {
            await this.options.onPipelineComplete({ ...context });
        }

        return context;
    }
}
