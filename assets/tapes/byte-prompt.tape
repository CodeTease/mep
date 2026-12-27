Output "assets/media/byte-prompt.gif"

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

Type "bun examples/byte-prompt.ts"
Enter
Wait+Screen /Set docker container memory limit/
Sleep 300ms
Backspace@60ms 3
Type "2"
Sleep 350ms
Tab
Sleep 350ms
Down
Sleep 300ms
Up
Sleep 400ms
Enter
Wait+Screen /Configured:/
Sleep 1.5s
