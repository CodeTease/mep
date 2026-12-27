Output "assets/media/snippet-prompt.gif"

Require bun

Set Shell "bash"
Set FontFamily "JetBrains Mono"
Set FontSize 18
Set Width 1200
Set Height 600
Set Padding 20
Set Theme "Catppuccin Mocha"
Set TypingSpeed 40ms

Env COLORTERM "truecolor"

Type "bun examples/snippet-prompt.ts"
Enter
Wait+Screen /Compose Commit Message/
Sleep 300ms
Tab
Sleep 200ms
Type "add interactive prompts"
Sleep 300ms
Tab
Sleep 200ms
Backspace@60ms 3
Type "42"
Sleep 400ms
Enter
Wait+Screen /Snippet Result:/
Sleep 1.5s
