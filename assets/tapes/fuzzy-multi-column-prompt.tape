Output "assets/media/fuzzy-multi-column-prompt.gif"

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

Type "bun examples/fuzzy-multi-column-prompt.ts"
Enter
Wait+Screen /Select a Pokemon/
Sleep 300ms
Type "char"
Sleep 450ms
Right
Sleep 350ms
Backspace@60ms 4
Sleep 350ms
Type "pid"
Sleep 450ms
Right
Sleep 350ms
Enter
Wait+Screen /Selected:/
Sleep 1.5s
