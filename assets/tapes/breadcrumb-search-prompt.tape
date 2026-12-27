Output "assets/media/breadcrumb-search-prompt.gif"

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

Type "bun examples/breadcrumb-search-prompt.ts"
Enter
Wait+Screen /Navigate and Search/
Sleep 450ms
Down@150ms 3
Sleep 300ms
Type "examp"
Sleep 450ms
Enter
Sleep 450ms
Type "basic"
Sleep 450ms
Enter
Wait+Screen /Selected Path:/
Sleep 1.5s
