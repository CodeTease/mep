Output "assets/media/form-prompt.gif"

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

Type "bun examples/form-prompt.ts"
Enter
Wait+Screen /User Registration/
Sleep 300ms
Tab
Sleep 250ms
Type "john"
Enter
Sleep 450ms
Type "@mep.dev"
Sleep 250ms
Enter
Sleep 200ms
Backspace@60ms 9
Type "Maintainer"
Sleep 350ms
Enter
Wait+Screen /User Data:/
Sleep 1.5s
