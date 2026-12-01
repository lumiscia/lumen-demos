# Advent of Code 2026, day 1

Day 1, "Dusty Shed", worked on the puzzle's public example: 1920×1080 at 30 fps, 356 frames
(about 12 s) and silent. A one-second "rendered with lumiscia" card fades into the puzzle. The 21
container IDs drop onto a tape one at a time while a copy of each falls into its bar, which grows a
unit and flashes as it lands. Once every ID is in, 57, 43 and 76 turn gold and the rest fall back,
the tape clears, and the three gold IDs fly up from under their bars into 57 × 43 × 76, which
counts up to 186276. The whole puzzle drifts closer and turns slightly off level the entire time.

`src/puzzle.ts` tallies the example and throws unless the answer is 186276.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, the title card and the drifting puzzle.
- `src/puzzle.ts`, `src/theme.ts`, `src/layout.ts`, `src/timing.ts`: the input and its answer;
  canvas and palette; where the tape, bars and equation sit; the cue sheet.
- `src/scenes/`: the title card, the input stream, the bars and the equation.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 215    # output/frame-215.png
```
