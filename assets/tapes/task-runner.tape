Output "assets/media/task-runner.gif"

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

Type "bun examples/task-runner.ts"
Enter
Wait+Screen@15s /buffered and shown/
Sleep 1.5s
