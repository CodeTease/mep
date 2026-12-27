Output "assets/media/slot-prompt.gif"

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

Type "bun examples/slot-prompt.ts"
Enter
Wait+Screen /Spin for your daily bonus/
Sleep 300ms
Space
Sleep 1.2s
Space
Wait+Screen@10s /Slot Result:/
Sleep 1.5s
