Output "assets/media/license-prompts.gif"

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

Type "bun examples/license-prompts.ts"
Enter
Wait+Screen /Select a license/
Sleep 350ms
Up
Sleep 500ms
Down
Sleep 500ms
Down
Sleep 500ms
Up
Sleep 400ms
Enter
Wait+Screen /Your project is now licensed/
Sleep 1.5s
