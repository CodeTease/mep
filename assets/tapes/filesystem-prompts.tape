Output "assets/media/filesystem-prompts.gif"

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

Type "bun examples/filesystem-prompts.ts"
Enter
Wait+Screen /Select a file/
Sleep 250ms
Type "/src"
Sleep 250ms
Tab
Sleep 250ms
Type "ind"
Sleep 250ms
Tab
Sleep 250ms
Enter
Wait+Screen /Navigate the project structure/
Sleep 250ms
Right
Sleep 250ms
Down
Sleep 250ms
Enter
Wait+Screen /Navigate directory/
Sleep 400ms
Down@100ms 6
Sleep 250ms
Enter
Sleep 400ms
Down@100ms 2
Sleep 250ms
Enter
Wait+Screen /Select files to include/
Sleep 250ms
Right
Sleep 200ms
Down@100ms 2
Space
Sleep 200ms
Down
Right
Down
Space
Sleep 300ms
Enter
Wait+Screen /Tree Select Result:/
Sleep 1.5s
