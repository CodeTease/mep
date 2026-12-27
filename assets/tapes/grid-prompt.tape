Output "assets/media/grid-prompt.gif"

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

Type "bun examples/grid-prompt.ts"
Enter
Wait+Screen /Configure Access Permissions/
Sleep 300ms
Type "r"
Sleep 250ms
Down
Space
Right
Space
Sleep 250ms
Down
Left
Space
Sleep 400ms
Enter
Wait+Screen /Grid Result:/
Sleep 1.5s
