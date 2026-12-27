Output "assets/media/data-visualization.gif"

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

Type "bun examples/data-visualization.ts"
Enter
Wait+Screen /Select a user from the table/
Sleep 250ms
Down@150ms 2
Sleep 250ms
Enter
Wait+Screen /Set your weekly availability/
Sleep 250ms
Space
Right
Space
Down
Type "1"
Right
Type "1"
Sleep 300ms
Enter
Wait+Screen /Organize your tasks/
Sleep 250ms
Space
Right@200ms 2
Space
Sleep 300ms
Enter
Wait+Screen /Adjust Project Timeline/
Sleep 250ms
Right@100ms 3
Down
Left@100ms 2
Sleep 300ms
Enter
Wait+Screen /Draw something/
Sleep 250ms
Right@20ms 8
Down@20ms 8
Space
Right@20ms 2
Space
Down@20ms 2
Space
Left@20ms 2
Space
Right@20ms 14
Space
Right@20ms 2
Space
Up@20ms 2
Space
Left@20ms 2
Space
Down@20ms 10
Left@20ms 14
Space
Down@20ms 2
Right@20ms 3
Space
Right@20ms 4
Space
Right@20ms 4
Space
Up@20ms 2
Right@20ms 3
Space
Sleep 400ms
Enter
Wait+Screen /Drawing Output:/
Sleep 1.5s
