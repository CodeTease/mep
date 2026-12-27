Output "assets/media/ip-prompt.gif"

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

Type "bun examples/ip-prompt.ts"
Enter
Wait+Screen /Enter Server IP Address/
Sleep 300ms
Type "192"
Sleep 200ms
Type "168"
Sleep 200ms
Type "1."
Sleep 200ms
Type "42"
Sleep 400ms
Enter
Wait+Screen /IP Result:/
Sleep 1.5s
