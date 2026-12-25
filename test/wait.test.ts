import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { WaitPrompt } from '../src/prompts/wait';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
    process.stdin.emit('data', Buffer.from(key));
};

describe('WaitPrompt', () => {
    let stdoutSpy: jest.SpyInstance;
    let output: string;

    const renderedOutput = () =>
        stdoutSpy.mock.calls.map((call) => String(call[0])).join('');

    beforeEach(() => {
        output = '';
        stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
            output += String(chunk);
            return true;
        }) as never);
    });

    afterEach(() => {
        stdoutSpy.mockRestore();
    });

    it('completes immediately when seconds is 0 and autoSubmit is enabled', async () => {
        const initialListeners = process.stdin.listenerCount('data');
        const promise = new WaitPrompt({ message: 'Working', seconds: 0, autoSubmit: true }).run();

        await expect(promise).resolves.toBeUndefined();
        expect(process.stdin.listenerCount('data')).toBe(initialListeners);
        expect(output).toContain('Done!');
        expect(output).not.toContain('Press Enter');
        expect(output).not.toContain('Please wait');
        expect(output).toContain('\u001b[?25h'); // Cursor restored
    });

    it('completes immediately for negative seconds with autoSubmit', async () => {
        const promise = new WaitPrompt({ message: 'Working', seconds: -2, autoSubmit: true }).run();

        await expect(promise).resolves.toBeUndefined();
    });

    it('waits for Enter when seconds is 0 without autoSubmit', async () => {
        const prompt = new WaitPrompt({ message: 'Working', seconds: 0 });
        const promise = prompt.run();
        let resolved = false;
        promise.then(() => {
            resolved = true;
        });

        await delay(20);
        expect(resolved).toBe(false);
        expect(output).toContain('Done! Press Enter to continue.');

        sendKey('\r');
        await expect(promise).resolves.toBeUndefined();
    });

    it('cleans up the prompt when cancelled with seconds <= 0', async () => {
        const initialListeners = process.stdin.listenerCount('data');
        const prompt = new WaitPrompt({ message: 'Working', seconds: 0 });
        const promise = prompt.run();

        sendKey('\u0003');
        await expect(promise).rejects.toThrow('User force closed');
        expect(process.stdin.listenerCount('data')).toBe(initialListeners);
    });

    it('renders the initial countdown and finishes after the duration', async () => {
        const prompt = new WaitPrompt({ message: 'Working', seconds: 1, autoSubmit: true });
        const promise = prompt.run();

        expect(renderedOutput()).toContain('Please wait... 1s');
        await expect(promise).resolves.toBeUndefined();
    });
});
