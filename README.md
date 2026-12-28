# Busy Ollie

Ollie the Maltipoo stands on Claude Code's message box and acts out what Claude is doing. He types when a command runs, thinks when Claude thinks, and hops when the work is done. Every subagent gets a helper pup of its own. Nothing else about Claude Code changes.

## Load him

From this folder, to keep him (replace the path with where the folder is):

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

To remove him: `claude plugin uninstall busy-ollie`.

## Dress him

Type `/ollie`, or right-click him, to open his wardrobe: outfit sets for him and his pups, single pieces to mix, favourites and a schedule.

To make the same mod for another dog, see `BUSY-PUP.md`.

## Where he shows

In the Claude desktop app, and in a terminal in the fullscreen layout.

## Credit and licence

Based on [busy-clawd](https://github.com/samyin999/busy-clawd) by samyin999, with a different character and wardrobe. MIT licence, see `LICENSE`.
