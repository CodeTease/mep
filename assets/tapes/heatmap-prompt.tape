Output "assets/media/heatmap-prompt.gif"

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

Type "bun examples/heatmap-prompt.ts"
Enter
Wait+Screen /Set your weekly availability/
Sleep 300ms
Space
Right
Space
Down
Type "1"
Right
Type "1"
Tab
Tab
Type "1"
Right
Space
Sleep 400ms
Enter
Wait+Screen /Availability Map:/
Sleep 1.5s
