Output "assets/media/pipeline-demo.gif"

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

Type "bun examples/pipeline-demo.ts"
Enter
Wait+Screen /What is your username/
Sleep 250ms
Type "alice"
Sleep 250ms
Enter
Wait+Screen /How old are you/
Sleep 250ms
Up@80ms 4
Sleep 250ms
Enter
Wait+Screen /Enter your email/
Sleep 250ms
Type "alice@mep.dev"
Sleep 250ms
Enter
Wait+Screen /Confirm details/
Sleep 300ms
Enter
Wait+Screen /Pipeline Finished/
Sleep 1.5s
