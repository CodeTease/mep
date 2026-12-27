Output "assets/media/schedule-prompt.gif"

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

Type "bun examples/schedule-prompt.ts"
Enter
Wait+Screen /Project Timeline/
Sleep 300ms
Right@100ms 4
Sleep 250ms
Down
Sleep 250ms
Left@100ms 3
Sleep 250ms
PageDown
Sleep 300ms
PageUp
Sleep 350ms
Enter
Wait+Screen /Schedule Result:/
Sleep 1.5s
