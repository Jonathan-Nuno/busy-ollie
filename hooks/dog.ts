import type { Dog } from '../types'

/**
 * Everything that makes Ollie himself, the big dog. Change a value here and every picture of him follows: standing, at his
 * computer, asleep, in his wardrobe and in a terminal. The first of his pups is a small one of him, and has his coat.
 *
 * Colors are written as `#rrggbb`. Sizes are in his own small pixels. Halves are fine, anything finer is not. His body, 24
 * wide and 20 high, and the places of his eyes aren't here: his clothes and the clicks on him are cut for those. Keep the
 * brackets and commas as they are.
 */
export const DOG: Dog = {
  coat: {
    // His fur. Not darker than #3a3635, or his black eyes are lost in a terminal.
    fur: '#fdf8ea',
    // His ears and paws: a little darker than his fur, and never the very same color.
    shade: '#f0e2c4',
    // The thin line around him: clearly darker than his fur, or for a dark dog clearly lighter.
    rim: '#b59a6c',
    // The fur round his eyes and nose. The same as his fur if he has no patches there; a dark dog needs a light one here.
    muzzle: '#fdf8ea',
  },

  // His collar. What stands out on his screens and in his wardrobe has this color too. Not exactly one of these, which mean
  // something there already: #c8323c (something went wrong), and #f2bd4b, #2f8560, #6aabf1 and #ee8fb4 (his pups).
  collar: '#1c93e0',
  // The tag that hangs from the middle of it.
  tag: '#c9d0d6',
  // His tongue. His nose and his eyes are always black.
  tongue: '#f0787a',

  // The tufts on top of his head, a row for each: [how far from his left side, how far up, how wide]. Not more than 2.5 up, or
  // his hats don't fit. The first number is 1 at the least, and the first and the last together 23 at the most. A smooth head
  // has none: put nothing between the outer brackets.
  fluff: [
    [2, 1.5, 20],
    [5, 2.5, 6],
    [13, 2.5, 6],
  ],

  ear: {
    // How far his ears reach out past the sides of his head: 2 to 3.
    out: 3,
    // One ear, and the other is its mirror image: [how far in from its outer edge, how far down from the top of his head, how
    // wide, how long]. The first is all of its length, and the second, wider and shorter, rounds it. His ears are longer or
    // shorter by the last number of both: 5 to 14 for the first, and 2 or 3 less for the second.
    pieces: [
      [1, 0, 3, 10.5],
      [0, 1, 5, 8],
    ],
  },

  // His nose, and the line of his mouth: [how far left of the middle, how far below the top of his eyes, how wide, how high].
  // Best left as they are: they just fit between his eyes and over his collar, and his glasses go around them.
  nose: [-2, 2, 4, 2],
  mouth: [-3, 4, 6, 1],
  // His tongue, in the same way, and how it hangs out further while he smiles.
  tongueOut: { resting: [-1, 5, 2, 2], smiling: [-1, 5, 2, 3] },

  // His tail, which only shows while he lies down. For each piece: [how far in from his right side, how far up over
  // his back, how wide, how high]. For a dog without one, put nothing between the outer brackets.
  tail: [
    [8, 3.5, 3, 4],
    [10, 4.5, 3.5, 2.5],
  ],
}
