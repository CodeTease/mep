Output "assets/media/quiz-text-prompt.gif"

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

Type "bun examples/quiz-text-prompt.ts"
Enter
Wait+Screen /largest planet/
Sleep 300ms
Type "Jupiter"
Sleep 300ms
Enter
Wait+Screen /Explanation:/
Sleep 1.5s
Enter
Wait+Screen /Quiz Text Result:/
Sleep 1.5s
