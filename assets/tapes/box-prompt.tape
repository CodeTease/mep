Output "assets/media/box-prompt.gif"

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

Type "bun examples/box-prompt.ts"
Enter
Wait+Screen /Set Box Model/
Sleep 300ms
Type "+"
Sleep 250ms
Type "+"
Sleep 250ms
Tab
Sleep 250ms
Backspace@60ms 2
Type "25"
Sleep 250ms
Tab
Sleep 250ms
Type "+"
Sleep 250ms
Tab
Sleep 250ms
Backspace@60ms 2
Type "30"
Sleep 400ms
Enter
Wait+Screen /Result Box:/
Sleep 1.5s
