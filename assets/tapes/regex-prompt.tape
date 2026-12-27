Output "assets/media/regex-prompt.gif"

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

Type "bun examples/regex-prompt.ts"
Enter
Wait+Screen /Enter a regex/
Sleep 300ms
Type@70ms '^[a-z.]+@[a-z.]+\.[a-z]{2,}$'
Sleep 600ms
Enter
Wait+Screen /Result Regex:/
Sleep 1.5s
