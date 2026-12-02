# Advent of Code 2026, day 2

Day 2, "Fulminating Farmland", worked on the puzzle's public example program, `obbvb`: 1920×1080 at
60 fps, 828 frames (13.8 s) and silent. A 3D robot stands on index 0 of a rainbow strip of
waypoints that winds through a field of mixed crops, sown in irregular patches, under a cloudy sky. For each letter, its lamp takes the letter's colour, a ring
closes on the next waypoint of that colour strictly ahead, and it hops there. The distance ticks up
by one for each waypoint it passes, and the hop leaves a beaded arc behind. The camera follows,
drawing back for the long hops. At 16 the robot cheers over a brief "rendered with lumiscia", then
somersaults to the next red waypoint while the counter runs back to 0. The fields repeat every 18
waypoints, so the last frame runs into the first.

`src/puzzle.ts` runs the program and throws unless the total is 16.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, the 3D stage under the text.
- `src/puzzle.ts`, `src/theme.ts`, `src/layout.ts`, `src/timing.ts`: the program and its hops; the
  palette; where the track runs; the cue sheet.
- `src/scenes/`: the stage and its camera, the land and its plants, the strip, the robot, the trail its hops leave
  and the text.
- `src/shaders/`: the sky, haze and vignette.
- `src/lib/nodes.ts`, `src/lib/solids.ts`: layering, gating and material helpers; coarse round
  shapes for things drawn by the hundred.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 330    # output/frame-330.png
```
