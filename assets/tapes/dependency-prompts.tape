Output "assets/media/dependency-prompts.gif"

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

Type "bun examples/dependency-prompts.ts"
Enter
Wait+Screen /Select your stack components/
Sleep 300ms
Down
Space
Sleep 350ms
Down
Space
Sleep 500ms
Down@100ms 2
Space
Sleep 350ms
Down@100ms 2
Space
Sleep 500ms
Down@100ms 3
Space
Sleep 500ms
Enter
Wait+Screen /Selected Stack/
Sleep 1.5s
