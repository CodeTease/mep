Output "assets/media/calendar-prompt.gif"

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

Type "bun examples/calendar-prompt.ts"
Enter
Wait+Screen /Pick a deployment date/
Sleep 300ms
Right@100ms 3
Down
Sleep 350ms
Enter
Wait+Screen /Select your vacation range/
Sleep 300ms
Left@80ms 5
Sleep 250ms
Enter
Right@80ms 7
Sleep 350ms
Enter
Wait+Screen /Select maintenance windows/
Sleep 300ms
Left@80ms 2
Enter
Right@80ms 3
Sleep 250ms
Enter
Down
Enter
Right@80ms 2
Sleep 250ms
Enter
Sleep 300ms
Type "d"
Wait+Screen /Select release days/
Sleep 300ms
Space
Right@80ms 2
Space
Down
Space
Sleep 350ms
Type "d"
Wait+Screen /Release schedule:/
Sleep 1.5s
