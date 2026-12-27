Output "assets/media/time-prompt.gif"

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

Type "bun examples/time-prompt.ts"
Enter
Wait+Screen /Schedule Daily Standup/
Sleep 300ms
Down
Sleep 250ms
Tab
Sleep 200ms
Down
Sleep 250ms
Tab
Sleep 200ms
Down
Sleep 400ms
Enter
Wait+Screen /Time Result:/
Sleep 1.5s
