import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { DependencyPrompt } from '../src/prompts/dependency';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
    process.stdin.emit('data', Buffer.from(key));
};

describe('DependencyPrompt', () => {
    let stdoutSpy: jest.SpyInstance;

    beforeEach(() => {
        stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    });

    afterEach(() => {
        stdoutSpy.mockRestore();
    });

    it('ignores Space and resolves to an empty list when there are no choices', async () => {
        const prompt = new DependencyPrompt<string>({ message: 'Dependencies', choices: [] });
        const promise = prompt.run();
        await delay(10);

        sendKey(' ');
        await delay(10);
        sendKey('\r');

        await expect(promise).resolves.toEqual([]);
    });

    it('ignores Space with no choices when autoResolve is disabled', async () => {
        const prompt = new DependencyPrompt<string>({
            message: 'Dependencies',
            choices: [],
            autoResolve: false,
        });
        const promise = prompt.run();
        await delay(10);

        sendKey(' ');
        await delay(10);
        sendKey('\r');

        await expect(promise).resolves.toEqual([]);
    });

    it('toggles selections with Space', async () => {
        const prompt = new DependencyPrompt<string>({
            message: 'Dependencies',
            choices: [{ title: 'A', value: 'a' }],
        });
        const promise = prompt.run();
        await delay(10);

        sendKey(' ');
        await delay(10);
        sendKey('\r');

        await expect(promise).resolves.toEqual(['a']);
    });

    it('ignores missing items without mutating checked state', () => {
        const prompt = new DependencyPrompt<string>({
            message: 'Dependencies',
            choices: [{ title: 'A', value: 'a' }],
        });

        (prompt as any).resolveDependencies(5, true);

        expect((prompt as any).checkedState).toEqual([false]);
    });
});
