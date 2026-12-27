Output "assets/media/phone-prompt.gif"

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

Type "bun examples/phone-prompt.ts"
Enter
Wait+Screen /Enter your phone number/
Sleep 300ms
Type@80ms "0912345678"
Sleep 350ms
Enter
Wait+Screen /Enter US phone/
Sleep 300ms
Tab
Sleep 250ms
Type "JP"
Sleep 350ms
Tab
Sleep 250ms
Type@80ms "9012345678"
Sleep 350ms
Enter
Wait+Screen /Result 2:/
Sleep 1.5s
