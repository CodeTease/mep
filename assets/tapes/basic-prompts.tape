Output "assets/media/basic-prompts.gif"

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

Type "bun examples/basic-prompts.ts"
Enter
Wait+Screen /What is your name/
Sleep 250ms
Enter
Sleep 450ms
Type "Mep Developer"
Sleep 250ms
Enter
Wait+Screen /Set a password/
Sleep 250ms
Type "abc"
Enter
Sleep 450ms
Type "12345"
Sleep 250ms
Enter
Wait+Screen /Enter your age/
Sleep 250ms
Up@80ms 5
Sleep 300ms
Enter
Wait+Screen /Subscribe to newsletter/
Sleep 250ms
Left
Sleep 300ms
Right
Sleep 300ms
Enter
Wait+Screen /Are you sure/
Sleep 250ms
Type "n"
Sleep 300ms
Type "y"
Sleep 300ms
Enter
Wait+Screen /Proceed: true/
Sleep 1.5s
