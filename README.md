# Busy Ollie

Ollie the Maltipoo stands on Claude Code's message box and acts out what Claude is doing, in the desktop app and in the terminal. He types when a command runs, thinks when Claude thinks, and hops when the work is done. Nothing else about Claude Code changes.

![Ollie thinks, reads, edits code, works beside three pups, sends one a paper plane, writes a reply and celebrates](docs/response.gif)

## Install him

```
claude plugin marketplace add Jonathan-Nuno/busy-ollie
claude plugin install busy-ollie@busy-ollie
```

Then restart Claude. The install warns that a hook may approve or rewrite tool calls, because it can't tell what that hook does. It passes every call and its result on as they are, and only looks at them to act them out.

**To update him,** type `claude plugin marketplace update busy-ollie` and `claude plugin update busy-ollie@busy-ollie`, and restart Claude.

**To remove him,** type `claude plugin uninstall busy-ollie@busy-ollie`. To only turn him off, `disable` in place of `uninstall`.

## What he does

<table>
<tr>
<td align="center" width="33%"><img src="docs/command.gif" alt="Ollie hops from key to key on a giant keyboard in front of a terminal"><br><b>Works when Claude does</b><br>Commands, edits, reading, the web and replies each have their own screen</td>
<td align="center" width="33%"><img src="docs/plane.gif" alt="Three pups work beside Ollie, and a paper plane glides over two of them to the third, which reads it"><br><b>Has a pup for each subagent</b><br>Up to five, each with a coat of its own</td>
<td align="center" width="33%"><img src="docs/compact.gif" alt="Ollie hops on a soft laptop and squashes lines of text into one"><br><b>Squashes the conversation</b><br>When it is compacted</td>
</tr>
<tr>
<td align="center"><img src="docs/idle.gif" alt="A butterfly lands on Ollie’s head, and he smiles"><br><b>Keeps himself busy</b><br>27 small things to do while he waits, and then a nap</td>
<td align="center"><img src="docs/click.gif" alt="Ollie is clicked, smiles and waves a paw"><br><b>Says hello</b><br>Click him or a pup</td>
<td align="center"><img src="docs/usage.gif" alt="Ollie sleeps with his face on the keyboard and fills the page with the letter z, until a small clock rings"><br><b>Sleeps when you are out of usage</b><br>Until his clock rings</td>
</tr>
</table>

<details>
<summary><b>See all his animations</b></summary>

**While Claude works**

<table>
<tr>
<td align="center" width="33%"><img src="docs/thinking.gif" alt="Ollie stands under a thought bubble"><br><b>Your message arrives</b><br>He thinks on his feet</td>
<td align="center" width="33%"><img src="docs/command.gif" alt="Ollie hops from key to key on a giant keyboard in front of a terminal"><br><b>Running a command</b><br>A terminal</td>
<td align="center" width="33%"><img src="docs/edit.gif" alt="A red line of code is swapped for a green one"><br><b>Editing a file</b><br>Red line out, green line in</td>
</tr>
<tr>
<td align="center"><img src="docs/read.gif" alt="A highlighted line moves down a page"><br><b>Reading or searching</b><br>A highlighted line</td>
<td align="center"><img src="docs/web.gif" alt="A web page loads and scrolls behind Ollie’s laptop"><br><b>Browsing the web</b><br>Pages loading</td>
<td align="center"><img src="docs/reply.gif" alt="Ollie types and a page fills with lines"><br><b>Writing a reply</b><br>A page filling up</td>
</tr>
<tr>
<td align="center"><img src="docs/thinking-again.gif" alt="Ollie sits at his laptop under a thought bubble"><br><b>Thinking partway through</b><br>His work waits on the screen</td>
<td align="center"><img src="docs/compact.gif" alt="Ollie hops on a soft laptop and squashes lines of text into one"><br><b>Compacting the conversation</b><br>Batch after batch, squashed flat</td>
<td align="center"><img src="docs/done.gif" alt="Ollie leaves his desk, hops twice and smiles"><br><b>Finished</b><br>Two small hops</td>
</tr>
</table>

**His pups, and the mail**

<table>
<tr>
<td align="center" width="50%"><img src="docs/agents.gif" alt="Three pups with laptops pop up, work, hop and leave, and Ollie celebrates"><br><b>Running subagents</b><br>A pup for each one, and a bar for each on his screen</td>
<td align="center" width="50%"><img src="docs/failed.gif" alt="A pup’s laptop shows a red cross and the pup ducks away"><br><b>A subagent fails</b><br>Its laptop gives out</td>
</tr>
<tr>
<td align="center"><img src="docs/tiny.gif" alt="Two tiny pups pop up on top of a pup’s laptop"><br><b>A subagent starts its own</b><br>Tiny pups on its laptop</td>
<td align="center"><img src="docs/call.gif" alt="A pup’s face appears on Ollie’s screen, and his on the pup’s laptop"><br><b>Messaging a subagent</b><br>A call, or a paper plane</td>
</tr>
<tr>
<td align="center"><img src="docs/letter-out.gif" alt="A small Ollie appears on the screen, takes a letter through the glass and reads it"><br><b>Messaging another session</b><br>A letter, pushed through the screen</td>
<td align="center"><img src="docs/letter-in.gif" alt="A small Ollie hands a letter out of the screen, and Ollie reads it"><br><b>Hearing from another session</b><br>He reads it before he goes on</td>
</tr>
</table>

**And the rest of the day**

<table>
<tr>
<td align="center" width="33%"><img src="docs/background.gif" alt="Ollie stands beside a small terminal, which ends with a green tick"><br><b>A command still running</b><br>A small terminal stays on</td>
<td align="center" width="33%"><img src="docs/offline.gif" alt="A signal on the screen never gets through"><br><b>No connection</b><br>He keeps trying</td>
<td align="center" width="33%"><img src="docs/refused.gif" alt="Ollie shakes his head at his laptop"><br><b>Claude won’t do something</b><br>He shakes his head</td>
</tr>
<tr>
<td align="center"><img src="docs/usage.gif" alt="Ollie sleeps with his face on the keyboard and fills the page with the letter z, until a small clock rings"><br><b>Out of usage</b><br>Asleep on his keyboard…</td>
<td align="center"><img src="docs/nightcap.gif" alt="A nightcap drops onto Ollie’s head, and he sips cocoa beside a small clock"><br><b>Out of usage</b><br>…or up with a cocoa</td>
<td align="center"><img src="docs/asleep.gif" alt="Ollie sleeps lying down, with z’s over him"><br><b>Five quiet minutes</b><br>He falls asleep</td>
</tr>
</table>

</details>

<details>
<summary><b>See his idles, his silly thoughts, and how he turns up</b></summary>
<br>

![25 of his idles, each with its name](docs/idles.gif)

![Ollie puts on a hat, moonwalks away and back, and waves](docs/moonwalk.gif)

![Ollie trips over nothing, falls flat on his face, gets up and strolls home](docs/trip.gif)

![Six silly things he does in a long think, each with its name](docs/silly.gif)

![All nine ways he turns up, each with its name](docs/arrivals.gif)

</details>

## Dress him

![Ollie and his five pups change from raincoats into winter, beach, bedtime, birthday and Christmas clothes](docs/wardrobe.gif)

Type `/ollie`, or right-click him, to open his wardrobe:

- **Outfits:** six sets for him and his pups, and single pieces to mix yourself.
- **Favourites and a schedule:** save what you like, and have it change by the clock or the date.
- **Animations:** tick the ones you want to see.

To make the same mod for another dog, see `BUSY-PUP.md`.

## Where he shows

![In a terminal, Ollie thinks, runs a command, edits code beside a pup, writes a reply and celebrates](docs/terminal.gif)

In the Claude desktop app, and in a terminal in the fullscreen layout: type `/tui fullscreen` if you don't see him. He needs Claude Code 2.1.334 or later. His tests run on Windows, Mac and Linux with every change.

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

The GIFs here are drawn by his own code. After a change to how he looks or moves, `bash tools/gifs.sh` draws them anew. It needs Node 22.18 or later, and Python with Pillow.

## Credit and licence

Based on [busy-clawd](https://github.com/samyin999/busy-clawd) by samyin999, with a different character and wardrobe. Not made or supported by Anthropic. MIT licence, see `LICENSE`.
