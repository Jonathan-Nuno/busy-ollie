# Busy Ollie

Ollie the Maltipoo stands on Claude Code's message box and acts out what Claude is doing. He types when a command runs, thinks when Claude thinks, and hops when the work is done. Every subagent gets a helper pup of its own. Nothing else about Claude Code changes.

## Install him

```
claude plugin marketplace add Jonathan-Nuno/busy-ollie
claude plugin install busy-ollie@busy-ollie
```

Then restart Claude. The install warns that a hook may approve or rewrite tool calls, because it can't tell what that hook does. It passes every call and its result on as they are, and only looks at them to act them out.

To update him, type `claude plugin marketplace update busy-ollie` and `claude plugin update busy-ollie@busy-ollie`, and restart Claude.

## Load him from a folder

To keep him that way (replace the path with where the folder is):

```
claude plugin marketplace add /path/to/busy-ollie
claude plugin install busy-ollie@busy-ollie
```

Then restart Claude.

To try him in a terminal without installing anything:

```
claude --plugin-dir /path/to/busy-ollie
```

Then type `/tui fullscreen`.

To remove him: `claude plugin uninstall busy-ollie@busy-ollie`. To only turn him off, `disable` in place of `uninstall`.

## Dress him

Type `/ollie`, or right-click him, to open his wardrobe: outfit sets for him and his pups, single pieces to mix, favourites and a schedule.

To make the same mod for another dog, see `BUSY-PUP.md`.

## Where he shows

In the Claude desktop app, and in a terminal in the fullscreen layout. He needs Claude Code 2.1.334 or later. His tests run on Windows, Mac and Linux with every change.

## Credit and licence

Based on [busy-clawd](https://github.com/samyin999/busy-clawd) by samyin999, with a different character and wardrobe. MIT licence, see `LICENSE`.
