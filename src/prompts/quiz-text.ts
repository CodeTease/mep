import { ANSI } from '../ansi';
import { symbols } from '../symbols';
import { theme } from '../theme';
import type { QuizTextOptions } from '../types';
import { TextPrompt } from './text';

export class QuizTextPrompt extends TextPrompt<QuizTextOptions> {
    private status: 'pending' | 'verifying' | 'revealed' = 'pending';
    private isCorrect: boolean = false;
    private closed: boolean = false;

    constructor(options: QuizTextOptions) {
        super(options);
    }

    protected cleanup() {
        this.closed = true;
        super.cleanup();
    }

    protected handleInput(char: string) {
        if (this.status === 'verifying') {
            return;
        }

        if (this.status === 'revealed') {
            if (char === '\r' || char === '\n') {
                this.submit(this.value);
            }
            return;
        }

        super.handleInput(char);
    }

    protected submit(value: string) {
        if (this.closed || this.status === 'verifying') {
            return;
        }

        if (this.status === 'pending') {
            this.status = 'verifying';
            this.value = value;

            this.checkCorrectness(value).then((correct) => {
                if (this.closed) return;
                this.isCorrect = correct;
                this.status = 'revealed';
                this.render(false);
            });
        } else {
            super.submit(value);
        }
    }

    private async checkCorrectness(value: string): Promise<boolean> {
        try {
            if (this.options.verify) {
                return await this.options.verify(value);
            }
            if (this.options.correctAnswer) {
                return value.trim().toLowerCase() === this.options.correctAnswer.trim().toLowerCase();
            }
            return false;
        } catch (_e) {
            return false;
        }
    }

    protected render(firstRender: boolean) {
        if (this.closed) return;

        if (this.status !== 'revealed') {
            super.render(firstRender);
            return;
        }

        // Revealed State
        let output = '';
        const icon = this.isCorrect ? `${theme.success}${symbols.tick}` : `${theme.error}${symbols.cross}`;
        output += `${icon} ${ANSI.BOLD}${theme.title}${this.options.message}${ANSI.RESET}\n`;

        const userValue = this.segments.join('');

        // Display user input
        if (this.isCorrect) {
            output += `  ${theme.success}${userValue}${ANSI.RESET} ${theme.success}(Correct)${ANSI.RESET}`;
        } else {
            output += `  ${theme.error}${userValue}${ANSI.RESET} ${theme.error}(Wrong)${ANSI.RESET}`;
        }

        // Show correct answer if wrong
        if (!this.isCorrect && this.options.correctAnswer) {
            output += `\n  ${theme.success}Correct Answer: ${this.options.correctAnswer}${ANSI.RESET}`;
        }

        // Explanation
        if (this.options.explanation) {
            output += `\n\n${ANSI.BOLD}Explanation:${ANSI.RESET}\n${theme.muted}${this.options.explanation}${ANSI.RESET}`;
        }

        output += `\n\n${ANSI.DIM}(Press Enter to continue)${ANSI.RESET}`;

        this.renderFrame(output);
    }
}
