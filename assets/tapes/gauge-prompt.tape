Output "assets/media/gauge-prompt.gif"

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

Type "bun examples/gauge-prompt.ts"
Enter
Wait+Screen /Stop the needle/
Sleep 750ms
Space
Wait+Screen /Gauge Result:/
Sleep 1.5s
