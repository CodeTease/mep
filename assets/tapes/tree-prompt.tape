Output "assets/media/tree-prompt.gif"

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

Type "bun examples/tree-prompt.ts"
Enter
Wait+Screen /Select a file from the project/
Sleep 300ms
Right
Sleep 300ms
Down@150ms 4
Sleep 400ms
Enter
Wait+Screen /Tree Result:/
Sleep 1.5s
