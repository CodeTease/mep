Output "assets/media/curl-prompt.gif"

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

Type "bun examples/curl-prompt.ts"
Enter
Wait+Screen /Construct API Request/
Sleep 300ms
Left
Sleep 350ms
Right
Sleep 300ms
Type "s"
Sleep 350ms
Type "s"
Sleep 350ms
Type "s"
Sleep 300ms
Tab
Sleep 300ms
Type "/1"
Sleep 300ms
Tab
Sleep 300ms
Enter
Wait+Screen /Edit Headers/
Sleep 250ms
Down@100ms 2
Type "X-Api-Key"
Tab
Type "dev-123"
Sleep 300ms
Enter
Wait+Screen /3 defined/
Sleep 300ms
Tab
Sleep 300ms
Enter
Wait+Screen /Edit Body/
Sleep 500ms
Enter
Wait+Screen /Construct API Request/
Sleep 300ms
Tab
Sleep 300ms
Enter
Wait+Screen /Final CURL Command/
Sleep 1.5s
