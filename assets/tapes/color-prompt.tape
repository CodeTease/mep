Output "assets/media/color-prompt.gif"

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

Type "bun examples/color-prompt.ts"
Enter
Wait+Screen /Pick your brand color/
Sleep 300ms
Right@25ms 15
Sleep 250ms
Down
Sleep 250ms
Left@25ms 20
Sleep 250ms
Down
Sleep 250ms
Right@25ms 10
Sleep 400ms
Enter
Wait+Screen /Color Result:/
Sleep 1.5s
