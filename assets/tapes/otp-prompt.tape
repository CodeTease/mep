Output "assets/media/otp-prompt.gif"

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

Type "bun examples/otp-prompt.ts"
Enter
Wait+Screen /Enter Verification Code/
Sleep 300ms
Type@180ms "482917"
Wait+Screen /OTP Result:/
Sleep 1.5s
