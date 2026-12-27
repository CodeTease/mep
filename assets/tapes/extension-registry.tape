Output "assets/media/extension-registry.gif"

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

Type "bun examples/extension-registry.ts"
Enter
Wait+Screen /Press Enter to collect/
Sleep 1.8s
Enter
Wait+Screen /Confetti collected/
Sleep 1.5s
