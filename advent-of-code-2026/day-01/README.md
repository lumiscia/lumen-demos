# Advent of Code 2026, day 1

Day 1, "Dusty Shed", worked on the puzzle's public example: 1920×1080 at 30 fps, 588 frames
(about 19.6 s) and silent. It opens on ink with the day's title and the problem in three lines,
its key words in the crates' colours, and a faint "rendered with lumiscia" under them. Beside them
the 21 container IDs fall one at a time into a pile of crates, rows of 6 down to 1, kicking up
dust under shafts of light from the shed's window. As the title shrinks into the corner, the
crates fly off the pile onto a shelf and the ground turns ultramarine. They hop off one at a time
onto a stack per ID, squashing and kicking up dust as they land, while a count rides on each stack.
The stacks then slide into rank, tallest first: 57, 43 and 76 bounce, and the rest drop out of
frame. On ink again, the three winners measure out a box: 57 draws an edge, 43 sweeps it into a
face, and 76 lifts it into a volume ruled in ten-unit cells, while each ID flies up from its stack
into 57 × 43 × 76 and the product counts up with the box to 186276. Dust drifts through the air
the whole time.

`src/puzzle.ts` tallies the example and throws unless the answer is 186276.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, every scene in order.
- `src/puzzle.ts`, `src/theme.ts`, `src/layout.ts`, `src/timing.ts`: the input, its tally and
  answer; palette and crate colours; where the shelf, stacks, box and equation sit; the cue sheet.
- `src/scenes/`: the ground and dust, the intro, the crates, the box and the equation.
- `src/lib/draw.ts`: layering, gating, path and spread helpers.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 330    # output/frame-330.png
```
