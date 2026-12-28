/**
 * Everything that makes the big dog himself. Change a value here and every picture of him follows: standing, at his
 * computer, asleep, in his wardrobe and in a terminal. Nothing in this file is drawn; `pixels.ts` reads it.
 *
 * Colors are written as `#rrggbb`. Sizes are in his own small pixels: his body is 24 of them wide, and from the top of his
 * head down to his collar it is 11. Halves are fine, anything finer is not.
 */
export const DOG = {
  name: 'Ollie',

  /** His coat: the fur itself, the darker shade of it on his ears and paws, the thin line around him, and the fur round his nose. */
  coat: { fur: '#fdf8ea', shade: '#f0e2c4', rim: '#b59a6c', muzzle: '#fdf8ea' },

  /** His collar, which goes right round him, and the tag that hangs from the middle of it. */
  collar: '#1c93e0',
  tag: '#c9d0d6',

  /** His tongue. His nose and his eyes are as dark as ink. */
  tongue: '#f0787a',

  /**
   * The tufts on top of his head, from the widest up. Each is: how far from his left side it begins, how far it stands
   * up over the top of his head, and how wide it is.
   */
  fluff: [
    [2, 1.5, 20],
    [5, 2.5, 6],
    [13, 2.5, 6],
  ],

  /**
   * One ear, as it hangs down over his cheek. `out` is how far it reaches past the side of his head. Each piece of it is:
   * how far in from the ear's outer edge, how far down from the top of his head, how wide and how high. The other ear is
   * the same, the other way round.
   */
  ear: {
    out: 3,
    pieces: [
      [1, 0, 3, 1],
      [0, 1, 5, 8],
      [1, 9, 3, 1.5],
    ],
  },

  /**
   * His nose, the line of his mouth and his tongue, as they sit between his eyes. Each is: how far left or right of the
   * middle it begins, how far below the top of his eyes, how wide and how high. With `smiling` his tongue hangs further out.
   */
  nose: [-2, 2, 4, 2],
  mouth: [-3, 4, 6, 1],
  tongueOut: { resting: [-1, 5, 2, 2], smiling: [-1, 5, 2, 3] },

  /**
   * His tail, which only shows while he lies down. Each piece is: how far left of his right side, how far up over his
   * back, how wide and how high.
   */
  tail: [
    [8, 3.5, 3, 4],
    [10, 4.5, 3.5, 2.5],
  ],

  /**
   * And as it lies round in front of him once he is curled up asleep, from its tip on. Each piece is: how far left of his
   * right side, how far up from the ground, how wide and how high.
   */
  curl: [
    [17, 3, 15, 3],
    [4, 5, 4.5, 5],
  ],
} as const
