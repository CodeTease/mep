import { type ColorOptions, MepCLI } from '../src';

async function pick(options: Omit<ColorOptions, 'message'>, keys = '\r') {
    const output = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    try {
        const result = MepCLI.color({ message: 'Color', ...options });
        process.stdin.emit('data', Buffer.from(keys));
        const color = await result;
        const frames = output.mock.calls.map(([chunk]) => String(chunk)).join('');
        expect(frames).toContain(color);
        return color;
    } finally {
        output.mockRestore();
    }
}

describe('ColorPrompt', () => {
    it('keeps uppercase, zero-padded hex by default and for explicit hex', async () => {
        expect(await pick({ initial: '#0a00bf' })).toBe('#0A00BF');
        expect(await pick({ initial: '0a00bf', format: 'hex' })).toBe('#0A00BF');
    });

    it('returns black as RGB without an initial value', async () => {
        expect(await pick({ format: 'rgb' })).toBe('rgb(0, 0, 0)');
    });

    it('formats the edited channels on submit', async () => {
        // Increment red, advance to green and decrement it, then submit with LF.
        const keys = '\x1b[C\t\x1b[D\n';
        expect(await pick({ initial: '#102030', format: 'rgb' }, keys)).toBe('rgb(17, 31, 48)');
    });

    it.each([
        ['#000000', 'hsl(0, 0%, 0%)'],
        ['#808080', 'hsl(0, 0%, 50.2%)'],
        ['#FFFFFF', 'hsl(0, 0%, 100%)'],
        ['#993366', 'hsl(330, 50%, 40%)'],
        ['#00FF00', 'hsl(120, 100%, 50%)'],
        ['#ABCDEF', 'hsl(210, 68%, 80.39%)'],
        ['#6366F1', 'hsl(238.73, 83.53%, 66.67%)'],
    ])('returns %s in HSL', async (initial, expected) => {
        expect(await pick({ initial, format: 'hsl' })).toBe(expected);
    });
});
