# Busy Pup: the same mod for another dog

## 1. Make it

Ollie stays as he is. Open a terminal in this folder and type the dog's name and a new folder for it:

```
bash tools/new-pup.sh Biscuit "../busy-biscuit"
```

The name is one word with the letters A to Z, 12 at the most. A name that would mix things up, such as Claude, Pup or Look, is turned down, and then nothing is made. The new mod is called `busy-biscuit` and its wardrobe opens with `/biscuit`. Always make a new dog from this folder, not from another dog's.

## 2. Change how the dog looks

Open `hooks/dog.ts` in the new folder. It has the coat, the ears, the tufts, the collar and the tail, and says next to each what it does and how far you can go. Save it. If the dog is a "she", the texts still say "he".

The big dog has five helper pups. The first is a small one of the dog and gets its colors by itself. The other four are apricot, chocolate, silver and charcoal, as they are here. If your dog has nearly the same coat as one of them, give that pup another: the list is `COATS` in `hooks/pixels.ts`, and the first line in it is the dog's own.

## 3. Look at it

In the new folder, draw its icon and open `.claude-plugin/icon.png`, which shows the dog standing:

```
node tools/draw-icon.mjs
```

This needs Node 22.18 or later (`node --version` tells). Without it the icon keeps showing Ollie, and everything else works.

The GIFs in its `README.md` show Ollie too, until you draw them anew:

```
bash tools/gifs.sh
```

That also needs Python with [Pillow](https://pillow.readthedocs.io) 10.1 or later (`python3 -m pip install pillow`), and takes about half a minute.

To see the dog move, type `claude --plugin-dir ../busy-biscuit`, and then `/tui fullscreen`. `claude plugin validate --strict ../busy-biscuit` says which line is wrong if you lost a comma or a bracket.

## 4. Keep it

```
claude plugin marketplace add /path/to/busy-biscuit
claude plugin install busy-biscuit@busy-biscuit
```

Put the folder that the first command printed in place of `/path/to/busy-biscuit`, and restart Claude. Every dog has its own clothes and settings, so they don't get in each other's way. They all stand in the same place though, so have one out at a time: `claude plugin disable busy-ollie`, and `enable` to have him back.
