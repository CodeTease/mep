import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { RatingPrompt } from '../src/prompts/rating';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sendKey = (key: string) => {
    process.stdin.emit('data', Buffer.from(key));
};

describe('RatingPrompt', () => {
    let stdoutSpy: jest.SpyInstance;

    beforeEach(() => {
        stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    });

    afterEach(() => {
        stdoutSpy.mockRestore();
    });

    it('selects 0 when min is 0', async () => {
        const prompt = new RatingPrompt({ message: 'Rating', min: 0, max: 5, initial: 3 });
        const promise = prompt.run();
        await delay(10);

        sendKey('0');
        await delay(10);
        sendKey('\r');

        await expect(promise).resolves.toBe(0);
    });

    it('defaults the initial value to a min of 0', async () => {
        const prompt = new RatingPrompt({ message: 'Rating', min: 0, max: 5 });
        const promise = prompt.run();
        await delay(10);

        sendKey('\u001b[D'); // Left at the lower bound changes nothing.
        await delay(10);
        sendKey('\r');

        await expect(promise).resolves.toBe(0);
    });

    it('honors max 0', async () => {
        const prompt = new RatingPrompt({ message: 'Rating', min: 0, max: 0 });
        const promise = prompt.run();
        await delay(10);

        sendKey('\u001b[C'); // Right at the upper bound changes nothing.
        await delay(10);
        sendKey('\r');

        await expect(promise).resolves.toBe(0);
    });
});
