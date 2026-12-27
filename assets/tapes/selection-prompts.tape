Output "assets/media/selection-prompts.gif"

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

Type "bun examples/selection-prompts.ts"
Enter
Wait+Screen /Choose your programming language/
Sleep 250ms
Down@120ms 2
Sleep 200ms
Up@120ms 2
Sleep 200ms
Enter
Wait+Screen /Select frameworks/
Sleep 250ms
Down
Space
Down@120ms 2
Space
Sleep 250ms
Enter
Wait+Screen /Select features/
Sleep 250ms
Space
Down@120ms 2
Space
Sleep 250ms
Enter
Wait+Screen /Select a country/
Sleep 250ms
Type "ja"
Sleep 600ms
Enter
Wait+Screen /Run a command/
Sleep 250ms
Type "bld"
Sleep 400ms
Enter
Wait+Screen /Command:/
Sleep 1.5s
