Output "assets/media/cron-prompt.gif"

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

Type "bun examples/cron-prompt.ts"
Enter
Wait+Screen /Set backup schedule/
Sleep 300ms
Up@100ms 5
Sleep 250ms
Tab
Sleep 200ms
Type "2"
Sleep 250ms
Tab
Sleep 200ms
Up
Sleep 250ms
Tab
Sleep 200ms
Tab
Sleep 200ms
Type "1"
Sleep 250ms
Space
Sleep 250ms
Type "5"
Sleep 400ms
Enter
Wait+Screen /Cron Result:/
Sleep 1.5s
