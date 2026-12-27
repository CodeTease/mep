Output "assets/media/connection-string-prompt.gif"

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

Type "bun examples/connection-string-prompt.ts"
Enter
Wait+Screen /Configure Primary Database/
Sleep 250ms
Down
Sleep 250ms
Up
Sleep 250ms
Enter
Wait+Screen /Host/
Sleep 200ms
Enter
Wait+Screen /Port/
Sleep 200ms
Up
Sleep 200ms
Down
Sleep 200ms
Enter
Wait+Screen /Authentication required/
Sleep 200ms
Enter
Wait+Screen /Username/
Sleep 200ms
Backspace@60ms 4
Type "admin"
Sleep 200ms
Enter
Wait+Screen /Password/
Sleep 200ms
Type "s3cr3t"
Sleep 200ms
Enter
Wait+Screen /Database name/
Sleep 200ms
Type "mep_db"
Sleep 250ms
Enter
Wait+Screen /Configure Local Cache/
Sleep 300ms
Enter
Wait+Screen /Database file path/
Sleep 250ms
Type "local.db"
Sleep 300ms
Enter
Wait+Screen /sqlite:\/\/local\.db/
Sleep 1.5s
