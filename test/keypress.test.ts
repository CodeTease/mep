import { describe, expect, it } from 'bun:test';
import { KeypressPrompt } from '../src/prompts/keypress';

describe('KeypressPrompt', () => {
    for (const [allowed, input] of [['A', 'a'], ['a', 'A'], ['A', 'A']]) {
        it(`accepts ${input} for ${allowed} and preserves the typed case`, async () => {
            const prompt = new KeypressPrompt({ message: 'Key', keys: [allowed, 'enter'] });
            const result = prompt.run();
            process.stdin.emit('data', Buffer.from('b'));
            process.stdin.emit('data', Buffer.from(input));
            process.stdin.emit('data', Buffer.from('\r'));
            expect(await result).toBe(input);
        });
    }
});
