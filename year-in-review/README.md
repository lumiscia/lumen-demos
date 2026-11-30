# Year in review

A year-in-review recap card, 1080×1920 at 60 fps, 300 frames (5 s) and silent, laid out from one
typed row of data. Over a flowing ground of contour rings, creased paper cut-outs carry the year
and the handle; the camera sweeps down a film strip onto a count-up of frames rendered, dives
into the number and comes out over the top five projects. The engine measures every line the
paper is cut to fit.

- `src/main.ts`: renders the film.
- `src/film.ts`: the ground, the three shots and the finishing pass, under one camera.
- `src/data.ts`: the row, and the product's own words around it.
- `src/theme.ts`: canvas, the beat grid and cue frames, eases, palettes and faces.
- `src/camera.ts`: where each idea sits in the world and the camera's path over them.
- `src/backdrop.ts`: the flowing ground, seen through the camera at a distance.
- `src/shots/`: the year, the tally and the top list, one file each.
- `src/components/`: the camera as composition functions, paper cut-outs, text set in the world,
  the counter, tags, measuring and the finishing blur and grain.
- `src/shaders/`: the WGSL ground, defined once in the composition's `shaders`.
- `src/lib/`: geometry, outlines, the paper's cut and creases, colour, number formats and motion.

```sh
pnpm check
pnpm render --frame 140   # output/frame-140.png
pnpm render               # output/render.mp4
```
