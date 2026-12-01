# Advent of Code 2026, day 1

Day 1, "Dusty Shed", worked on the puzzle's public example: 1920×1080 at 30 fps, 499 frames
(about 16.6 s) and silent. A one-second "rendered with lumiscia" card gives way to the day's title
and the problem in three lines. The title then shrinks into the corner, and the 21 container IDs
drop onto a tape one at a time while a copy of each falls into its bar, which grows a unit and
flashes white as it lands. Once every ID is in, 57, 43 and 76 turn red and the rest fall back to
graphite, the tape clears, and the three red IDs fly up from under their bars into 57 × 43 × 76,
which counts up to 186276. The whole film pushes in slowly as it plays.

`src/puzzle.ts` tallies the example and throws unless the answer is 186276.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, the title card and the slowly pushing-in puzzle.
- `src/puzzle.ts`, `src/theme.ts`, `src/layout.ts`, `src/timing.ts`: the input and its answer;
  canvas and palette; where the tape, bars and equation sit; the cue sheet.
- `src/scenes/`: the title card, the intro, the input stream, the bars and the equation.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 140    # output/frame-140.png
```
