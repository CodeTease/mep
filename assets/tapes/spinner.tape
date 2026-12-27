Output "assets/media/spinner.gif"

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

Type "bun examples/spinner.ts"
Enter
Wait+Screen@10s /All MepCLI features demonstrated/
Sleep 1.5s
