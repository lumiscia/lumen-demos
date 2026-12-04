# Advent of Code 2026, day 3

Day 3, "Foggy Forest", part 1 on the puzzle's public example: 1080×1920 at 60 fps, 1050 frames
(17.5 s), with a voiceover. Nine christmas trees drop into the snow under the day's title. As the
voice explains the map, its grid is ruled into the snow, dashes trace one square and its corner
trees hop. The four small squares are strung with red and gold lights one by one, the big one lands
on "five", and a gift tag counts them.
Captions appear a word at a time, a red pill sliding to the word being said.

`src/puzzle.ts` finds the squares and throws unless there are 5.

- `src/voice.ts`: the voiceover's file, length, phrase times and word times. To swap the voice, add a file to
  `audio/` and edit these; every beat follows.
- `src/timing.ts`: the cue sheet built from them.
- `src/film.ts`, `src/main.ts`: the composition, with the voice on its own track, and its render.
- `src/theme.ts`, `src/layout.ts`: the palette; the camera and where the text sits.
- `src/scenes/`: the stage, trees, lights, gift tag and text.
- `src/shaders/`: the sky, falling snow and vignette.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 330    # output/frame-330.png
```
