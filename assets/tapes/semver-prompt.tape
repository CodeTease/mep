Output "assets/media/semver-prompt.gif"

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

Type "bun examples/semver-prompt.ts"
Enter
Wait+Screen /Bump Package Version/
Sleep 300ms
Down
Sleep 400ms
Down
Sleep 400ms
Up
Sleep 400ms
Enter
Wait+Screen /SemVer Result:/
Sleep 1.5s
