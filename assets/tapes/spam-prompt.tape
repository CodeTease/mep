Output "assets/media/spam-prompt.gif"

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

Type "bun examples/spam-prompt.ts"
Enter
Wait+Screen /Hold on! Confirm deployment/
Sleep 300ms
Space@20ms 30
Enter
Wait+Screen /Spam Result:/
Sleep 1.5s
