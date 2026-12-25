import { spawn } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { ANSI } from '../ansi';
import { Prompt } from '../base';
import { symbols } from '../symbols';
import { theme } from '../theme';
import type { EditorOptions } from '../types';

export class EditorPrompt extends Prompt<string, EditorOptions> {
    private errorMsg: string = '';
    private status: 'pending' | 'editing' | 'done' = 'pending';
    private tempFilePath: string | null = null;
    private autoLaunchTimer?: NodeJS.Timeout;

    constructor(options: EditorOptions) {
        super(options);
        // Default waitUserInput to true if not specified
        if (this.options.waitUserInput === undefined) {
            this.options.waitUserInput = true;
        }
    }

    protected cleanup() {
        if (this.autoLaunchTimer) {
            clearTimeout(this.autoLaunchTimer);
            this.autoLaunchTimer = undefined;
        }
        if (this.tempFilePath) {
            try {
                if (fs.existsSync(this.tempFilePath)) {
                    fs.unlinkSync(this.tempFilePath);
                }
            } catch (_error) {
                // Ignore cleanup errors
            }
        }
        super.cleanup();
    }

    protected render(firstRender: boolean) {
        if (this.status === 'editing') {
            return; // Don't render while editor is open (stdio inherited)
        }

        const icon = this.status === 'done' ? theme.success + symbols.tick : theme.main + '?';
        const message = `${theme.title}${this.options.message}${ANSI.RESET}`;
        const hint = this.options.waitUserInput
            ? ` ${theme.muted}[Press <Enter> to launch editor]${ANSI.RESET}`
            : ` ${theme.muted}[Launching editor...]${ANSI.RESET}`;

        let output = `${icon} ${ANSI.BOLD}${message}${ANSI.RESET}${hint}`;

        if (this.errorMsg) {
            output += `\n${theme.error}>> ${this.errorMsg}${ANSI.RESET}`;
        }

        this.renderFrame(output);

        // Auto-launch handling
        if (firstRender && this.options.waitUserInput === false) {
            // We need to delay slightly to ensure the render frame is flushed
            // and raw mode setup is complete from .run()
            this.autoLaunchTimer = setTimeout(() => {
                this.autoLaunchTimer = undefined;
                this.spawnEditor();
            }, 50);
        }
    }

    protected handleInput(char: string) {
        if (this.status !== 'pending') return;

        // Enter
        if (char === '\r' || char === '\n') {
            this.spawnEditor();
        }
    }

    private resolveEditor(): { cmd: string; args: string[] } {
        // 1. Env vars
        const envEditor = process.env.VISUAL || process.env.EDITOR;
        if (envEditor) {
            const parts = envEditor.split(' ');
            return { cmd: parts[0], args: parts.slice(1) };
        }

        // 2. OS specific
        if (process.platform === 'win32') {
            // Priority: notepad -> code -> wordpad
            return { cmd: 'notepad', args: [] };
        } else {
            // Unix/Linux/Mac
            // Priority: vim -> nano -> vi
            // We'll stick to 'vim' as the default safe bet if we can't detect.
            // A more robust solution would check paths, but for now we assume 'vim'.
            return { cmd: 'vim', args: [] };
        }
    }

    private spawnEditor() {
        if (this.autoLaunchTimer) {
            clearTimeout(this.autoLaunchTimer);
            this.autoLaunchTimer = undefined;
        }
        if (this.status !== 'pending') return;

        // An external editor needs a real terminal to attach to. Without one
        // (pipes, CI, tests) the child cannot run, so settle instead of hanging.
        if (!this.stdin.isTTY || typeof this.stdin.setRawMode !== 'function') {
            this.cancel(new Error('Cannot launch editor: stdin is not a TTY'));
            return;
        }

        this.status = 'editing';

        // 1. Prepare Temp File
        const ext = this.options.extension || '.txt';
        // Ensure extension has dot
        const safeExt = ext.startsWith('.') ? ext : '.' + ext;
        const filename = `mep-editor-${Date.now()}-${Math.floor(Math.random() * 1000)}${safeExt}`;
        this.tempFilePath = path.join(os.tmpdir(), filename);
        const initialContent = this.options.initial || '';

        try {
            fs.writeFileSync(this.tempFilePath, initialContent, 'utf8');
        } catch (e) {
            this.errorMsg = `Failed to create temp file: ${(e as Error).message}`;
            this.status = 'pending';
            this.render(false);
            return;
        }

        // 2. Resolve Editor
        const { cmd, args } = this.resolveEditor();
        const editorArgs = [...args, this.tempFilePath];

        // 3. Pause Mep
        // Temporarily disable mouse tracking if it was enabled
        const shouldEnableMouse = (this.options as any).mouse !== false && this.capabilities.hasMouse;
        if (shouldEnableMouse) {
            this.print(ANSI.DISABLE_MOUSE);
        }

        // Pause stdin and raw mode to allow child process to take over TTY
        if (typeof this.stdin.setRawMode === 'function') {
            this.stdin.setRawMode(false);
        }
        this.stdin.pause();

        // 4. Spawn
        const child = spawn(cmd, editorArgs, {
            stdio: 'inherit',
            shell: true,
        });

        child.on('error', (err) => {
            this.restoreMep();
            this.status = 'pending';
            this.errorMsg = `Could not launch editor '${cmd}': ${err.message}`;
            this.render(false);
        });

        child.on('exit', (code) => {
            // 5. Read Result
            let content = initialContent;
            try {
                if (this.tempFilePath && fs.existsSync(this.tempFilePath)) {
                    content = fs.readFileSync(this.tempFilePath, 'utf8');
                    fs.unlinkSync(this.tempFilePath); // Cleanup
                    this.tempFilePath = null; // Mark as cleaned
                }
            } catch (_e) {
                // Ignore read/delete errors
            }

            this.restoreMep();

            if (code !== 0) {
                this.status = 'pending';
                this.errorMsg = `Editor exited with code ${code}`;
                this.render(false);
                return;
            }

            // Success
            this.status = 'done';

            if (content.endsWith('\n')) {
                content = content.slice(0, -1);
            }
            if (content.endsWith('\r')) {
                content = content.slice(0, -1);
            }

            this.submit(content);
        });
    }

    private restoreMep() {
        this.stdin.resume();
        if (typeof this.stdin.setRawMode === 'function') {
            this.stdin.setRawMode(true);
        }

        // Re-enable mouse if it was enabled
        const shouldEnableMouse = (this.options as any).mouse !== false && this.capabilities.hasMouse;
        if (shouldEnableMouse) {
            this.print(ANSI.SET_ANY_EVENT_MOUSE + ANSI.SET_SGR_EXT_MODE_MOUSE);
        }
        this.print(ANSI.HIDE_CURSOR); // Ensure cursor is hidden again for Mep
    }
}
