Output "assets/media/form-prompts.gif"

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

Type "bun examples/form-prompts.ts"
Enter
Wait+Screen /User Registration/
Sleep 250ms
Tab
Type "alice@mep.dev"
Enter
Sleep 200ms
Enter
Wait+Screen /When is the event/
Sleep 250ms
Right@100ms 2
Up
Sleep 200ms
Tab
Up
Sleep 300ms
Enter
Wait+Screen /Set meeting time/
Sleep 250ms
Down
Tab
Down
Tab
Down
Sleep 300ms
Enter
Wait+Screen /Pick a theme color/
Sleep 250ms
Down
Right@20ms 20
Down
Right@20ms 15
Sleep 300ms
Enter
Wait+Screen /Enter tags/
Sleep 250ms
Type "typescript"
Enter
Sleep 200ms
Type "tui"
Enter
Sleep 300ms
Enter
Wait+Screen /Tags:/
Sleep 1.5s
