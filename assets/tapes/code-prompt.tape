Output "assets/media/code-prompt.gif"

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

Type "bun examples/code-prompt.ts"
Enter
Wait+Screen /Configure Server \(JSON\)/
Sleep 250ms
Type "localhost"
Tab
Type "8080"
Tab
Type "true"
Sleep 250ms
Enter
Wait+Screen /Configure Server \(TOML\)/
Sleep 250ms
Type "0.0.0.0"
Tab
Type "3000"
Tab
Type "false"
Sleep 250ms
Enter
Wait+Screen /Configure Server \(Env\)/
Sleep 250ms
Type "api.mep.dev"
Tab
Type "8443"
Tab
Type "true"
Sleep 250ms
Enter
Wait+Screen /Data Entry \(CSV\)/
Sleep 250ms
Type "Alice"
Tab
Type "Bob"
Tab
Type "Charlie"
Sleep 250ms
Enter
Wait+Screen /Deploy Script \(Shell\)/
Sleep 250ms
Type "production"
Tab
Type "main"
Sleep 250ms
Enter
Wait+Screen /Application Properties/
Sleep 250ms
Type "mep-cli"
Tab
Type "2.0.0"
Tab
Type "true"
Sleep 250ms
Enter
Wait+Screen /Properties Result:/
Sleep 1.5s
