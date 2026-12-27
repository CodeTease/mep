Output "assets/media/map-prompt.gif"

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

Type "bun examples/map-prompt.ts"
Enter
Wait+Screen /Configure Environment Variables/
Sleep 300ms
Down
Sleep 250ms
Tab
Sleep 300ms
Down@120ms 2
Sleep 250ms
Type "PORT"
Tab
Type "3000"
Sleep 400ms
Enter
Wait+Screen /Map Result:/
Sleep 1.5s
