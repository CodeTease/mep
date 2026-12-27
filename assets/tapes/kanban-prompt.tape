Output "assets/media/kanban-prompt.gif"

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

Type "bun examples/kanban-prompt.ts"
Enter
Wait+Screen /Organize your tasks/
Sleep 300ms
Space
Sleep 250ms
Right
Sleep 250ms
Right
Sleep 250ms
Space
Sleep 300ms
Left
Sleep 200ms
Space
Sleep 200ms
Right
Down
Sleep 200ms
Space
Sleep 400ms
Enter
Wait+Screen /Kanban Board State:/
Sleep 1.5s
