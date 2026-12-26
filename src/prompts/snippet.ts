import { ANSI } from '../ansi';
import { Prompt } from '../base';
import { theme } from '../theme';
import type { MouseEvent, SnippetOptions } from '../types';
import { stringWidth } from '../utils';

interface Token {
    type: 'static' | 'variable';
    value: string; // For static: text. For variable: name.
}

export class SnippetPrompt extends Prompt<string, SnippetOptions> {
    private tokens: Token[] = [];
    private variableTokens: number[] = []; // Indices in this.tokens
    private values: Record<string, string> = {};
    private activeVarIndex: number = 0; // Index in variableTokens
    private cursor: number = 0; // Cursor in active variable value
    private errorMsg: string = '';
    private lastLinesUp: number = 0;

    constructor(options: SnippetOptions) {
        super(options);
        this.parseTemplate();

        // Initialize values
        if (options.values) {
            this.values = { ...options.values };
        }
        // Ensure all vars have entries
        this.variableTokens.forEach((idx) => {
            const varName = this.tokens[idx].value;
            if (this.values[varName] === undefined) {
                this.values[varName] = '';
            }
        });

        if (this.variableTokens.length > 0) {
            const firstVar = this.tokens[this.variableTokens[0]].value;
            this.cursor = this.values[firstVar].length;
        }
    }

    private parseTemplate() {
        const regex = /\$\{([a-zA-Z0-9_]+)\}/g;
        let lastIndex = 0;
        let match;

        while ((match = regex.exec(this.options.template)) !== null) {
            if (match.index > lastIndex) {
                this.tokens.push({
                    type: 'static',
                    value: this.options.template.substring(lastIndex, match.index),
                });
            }
            this.tokens.push({ type: 'variable', value: match[1] });
            this.variableTokens.push(this.tokens.length - 1);
            lastIndex = regex.lastIndex;
        }

        if (lastIndex < this.options.template.length) {
            this.tokens.push({
                type: 'static',
                value: this.options.template.substring(lastIndex),
            });
        }
    }

    protected render(firstRender: boolean) {
        if (!firstRender && this.lastLinesUp > 0) {
            this.print(`\x1b[${this.lastLinesUp}B`);
        }
        this.lastLinesUp = 0;

        // Build the string
        let output = '';
        // Plain (unstyled) text of the snippet, used to locate the caret.
        let visibleText = '';
        let cursorTextIndex = 0;

        // Prefix/Message
        const prefix = `${theme.success}? ${ANSI.BOLD}${theme.title}${this.options.message || 'Fill snippet'}${ANSI.RESET}\n`;
        output += prefix;

        let snippetLine = '';

        this.tokens.forEach((token, index) => {
            if (token.type === 'static') {
                snippetLine += `${theme.muted}${token.value}${ANSI.RESET}`;
                visibleText += token.value;
            } else {
                const isFocused = this.variableTokens[this.activeVarIndex] === index;
                const val = this.values[token.value] || '';
                // Placeholder if empty?
                const displayVal = val.length === 0 && isFocused ? '' : val; // maybe show placeholder?

                let styledVal = displayVal;
                if (isFocused) {
                    styledVal = `${ANSI.UNDERLINE}${theme.main}${displayVal}${ANSI.RESET}`;
                    // Remember where the caret sits inside the plain snippet text.
                    cursorTextIndex = visibleText.length + Math.min(this.cursor, displayVal.length);
                } else {
                    styledVal = `${theme.main}${displayVal}${ANSI.RESET}`;
                }

                snippetLine += styledVal;
                visibleText += displayVal;
            }
        });

        output += snippetLine;

        if (this.errorMsg) {
            output += `\n${theme.error}>> ${this.errorMsg}${ANSI.RESET}`;
        }

        output += `\n${theme.muted}(Tab to next variable, Enter to submit)${ANSI.RESET}`;

        this.renderFrame(output);

        // Position Cursor
        this.print(ANSI.SHOW_CURSOR);

        // We need to move to correct line and column.
        // The frame ends with the hint line, so the caret position is
        // resolved relative to the bottom of the frame.
        //
        // Frame (top to bottom):
        // 1. Message
        // 2..n. Snippet rows (one row per newline in the rendered snippet)
        // n+1. Error (optional)
        // last. Hint

        const textBeforeCursor = visibleText.slice(0, cursorTextIndex);
        const cursorRow = textBeforeCursor.split('\n').length - 1;
        const cursorColumn = stringWidth(textBeforeCursor.slice(textBeforeCursor.lastIndexOf('\n') + 1));
        const snippetRows = visibleText.split('\n').length;

        // Rows below the caret inside the snippet, plus the error row (optional)
        // and the hint row that ends the frame.
        const linesUp = snippetRows - 1 - cursorRow + 1 + (this.errorMsg ? 1 : 0);

        if (linesUp > 0) {
            this.print(`\x1b[${linesUp}A`);
            this.lastLinesUp = linesUp;
        }

        this.print(ANSI.CURSOR_LEFT);
        if (cursorColumn > 0) {
            this.print(`\x1b[${cursorColumn}C`);
        }
    }

    protected cleanup() {
        if (this.lastLinesUp > 0) {
            this.print(`\x1b[${this.lastLinesUp}B`);
            this.lastLinesUp = 0;
        }
        super.cleanup();
    }

    protected handleInput(char: string, _key: Buffer) {
        // Navigation: Tab / Shift+Tab
        if (char === '\u001b[Z') {
            // Shift Tab -> Prev
            this.moveFocus(-1);
            return;
        }

        if (char === '\t') {
            this.moveFocus(1);
            return;
        }

        // Enter
        if (char === '\r' || char === '\n') {
            this.submitSnippet();
            return;
        }

        // Templates without placeholders are read-only: there is nothing to edit.
        if (this.variableTokens.length === 0) {
            return;
        }

        // Editing
        const activeTokenIdx = this.variableTokens[this.activeVarIndex];
        const varName = this.tokens[activeTokenIdx].value;
        const val = this.values[varName];

        if (char === '\u0008' || char === '\x7f') {
            // Backspace
            if (this.cursor > 0) {
                const pre = val.slice(0, this.cursor - 1);
                const post = val.slice(this.cursor);
                this.values[varName] = pre + post;
                this.cursor--;
                this.render(false);
            }
            return;
        }

        if (this.isLeft(char)) {
            if (this.cursor > 0) this.cursor--;
            this.render(false);
            return;
        }
        if (this.isRight(char)) {
            if (this.cursor < val.length) this.cursor++;
            this.render(false);
            return;
        }

        if (!/^[\x00-\x1F]/.test(char) && !char.startsWith('\x1b')) {
            const pre = val.slice(0, this.cursor);
            const post = val.slice(this.cursor);
            this.values[varName] = pre + char + post;
            this.cursor += char.length;
            this.render(false);
        }
    }

    protected handleMouse(event: MouseEvent) {
        if (event.action === 'scroll') {
            if (event.scroll === 'up') {
                this.moveFocus(-1);
            } else if (event.scroll === 'down') {
                this.moveFocus(1);
            }
        }
    }

    private moveFocus(direction: number) {
        const nextIndex = this.activeVarIndex + direction;
        if (nextIndex >= 0 && nextIndex < this.variableTokens.length) {
            this.activeVarIndex = nextIndex;
            const varName = this.tokens[this.variableTokens[this.activeVarIndex]].value;
            this.cursor = this.values[varName].length;
            this.render(false);
        }
    }

    private submitSnippet() {
        // Construct final string
        let result = '';
        this.tokens.forEach((token) => {
            if (token.type === 'static') {
                result += token.value;
            } else {
                result += this.values[token.value] || '';
            }
        });
        this.submit(result);
    }
}
