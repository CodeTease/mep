import { ANSI } from '../ansi';
import { symbols } from '../symbols';
import { theme } from '../theme';
import type { QuizSelectOptions, SelectChoice, Separator } from '../types';
import { SelectPrompt } from './select';

export class QuizSelectPrompt<V> extends SelectPrompt<V, QuizSelectOptions<V>> {
    private status: 'pending' | 'revealed' = 'pending';
    private isCorrect: boolean = false;
    /** Index into `options.choices` of the answer the user picked, or -1 while pending. */
    private userSelectionIndex: number = -1;
    /** Value of the answer the user picked, kept so a later submit cannot drift. */
    private userSelectionValue: V | null = null;

    constructor(options: QuizSelectOptions<V>) {
        super(options);
    }

    protected handleInput(char: string) {
        if (this.status === 'revealed') {
            // Wait for Enter to submit
            if (char === '\r' || char === '\n') {
                this.submit(this.userSelectionValue as V);
            }
            return;
        }

        if (this.status === 'pending') {
            // Intercept Enter
            if (char === '\r' || char === '\n') {
                const choices = this.getFilteredChoices();
                if (choices.length === 0) return;

                const selectedChoice = choices[this.selectedIndex];
                if (!selectedChoice || this.isSeparator(selectedChoice)) return;

                // Remember the answer against the unfiltered list: the search filter
                // must not influence the revealed view or the submitted value.
                this.userSelectionIndex = this.getFilteredIndexes()[this.selectedIndex] ?? -1;
                this.userSelectionValue = (selectedChoice as SelectChoice<V>).value;

                // Check correctness
                this.isCorrect = this.userSelectionValue === this.options.correctValue;

                this.status = 'revealed';
                this.render(false);
                return;
            }

            // Delegate navigation to super
            super.handleInput(char);
        }
    }

    protected render(firstRender: boolean) {
        if (this.status === 'pending') {
            super.render(firstRender);
            return;
        }

        // Revealed State
        let output = '';
        // Render the full list so a filter that excluded the correct answer cannot
        // hide it from the reveal.
        const choices = this.options.choices as (SelectChoice<V> | Separator)[];
        const correctIndex = choices.findIndex(
            (choice) => !this.isSeparator(choice) && (choice as SelectChoice<V>).value === this.options.correctValue,
        );

        const { start, end } = this.getRevealRange(choices.length, this.userSelectionIndex, correctIndex);

        // Header
        const icon = this.isCorrect ? `${theme.success}${symbols.tick}` : `${theme.error}${symbols.cross}`;
        output += `${icon} ${ANSI.BOLD}${theme.title}${this.options.message}${ANSI.RESET}\n`;

        const visibleChoices = choices.slice(start, end);

        visibleChoices.forEach((choice, index) => {
            if (index > 0) output += '\n';

            if (this.isSeparator(choice)) {
                output += `  ${ANSI.DIM}${(choice as Separator).text || symbols.line.repeat(8)}${ANSI.RESET}`;
            } else {
                // Determine absolute index to match with user selection
                const actualIndex = start + index;
                const isSelected = actualIndex === this.userSelectionIndex;
                const isCorrectAnswer = (choice as SelectChoice<V>).value === this.options.correctValue;

                let prefix = '  ';
                let style = ANSI.RESET;

                if (isSelected) {
                    if (this.isCorrect) {
                        prefix = `${theme.success}${symbols.pointer} `;
                        style = theme.success;
                    } else {
                        prefix = `${theme.error}${symbols.cross} `;
                        style = theme.error;
                    }
                } else if (isCorrectAnswer) {
                    prefix = `${theme.success}${symbols.pointer} `;
                    style = theme.success;
                }

                output += `${prefix}${style}${(choice as SelectChoice<V>).title}${ANSI.RESET}`;

                if (isSelected && !this.isCorrect) {
                    output += ` ${theme.error}(Your Answer)${ANSI.RESET}`;
                }
                if (isCorrectAnswer && !isSelected) {
                    output += ` ${theme.success}(Correct)${ANSI.RESET}`;
                }
            }
        });

        // Explanation
        if (this.options.explanation) {
            output += `\n\n${ANSI.BOLD}Explanation:${ANSI.RESET}\n${theme.muted}${this.options.explanation}${ANSI.RESET}`;
        }

        output += `\n\n${ANSI.DIM}(Press Enter to continue)${ANSI.RESET}`;

        this.renderFrame(output);
    }

    /**
     * Computes the slice of `options.choices` shown in the revealed view.
     *
     * The window always contains the user's answer and the correct answer. When they
     * are further apart than one page the window grows instead of hiding one of them;
     * otherwise it stays a regular page around them.
     */
    private getRevealRange(total: number, selectedIndex: number, correctIndex: number): { start: number; end: number } {
        if (total <= this.pageSize) return { start: 0, end: total };

        const anchors = [selectedIndex, correctIndex].filter((index) => index >= 0 && index < total);
        if (anchors.length === 0) return { start: 0, end: this.pageSize };

        const lowest = Math.min(...anchors);
        const highest = Math.max(...anchors) + 1;

        // Both answers must stay visible, so widen the window when a page cannot hold them.
        if (highest - lowest > this.pageSize) return { start: lowest, end: highest };

        let start = Math.max(0, Math.min(lowest, total - this.pageSize));
        if (highest > start + this.pageSize) start = highest - this.pageSize;

        return { start, end: start + this.pageSize };
    }
}
