# Bar chart

A lumiscia.com landing tile, 1920×1080 at 30 fps, 240 frames (8 s) and silent, looping
seamlessly. Seven bars in seven colours re-rank on every beat: each springs to its new slot and
height, leaning into the slide, climbers lift over the others on a longer hard shadow and fallers
sink under. The loop is one day on the landing tiles' shared clock: noon, dusk, night and dawn
each sweep in behind a leaning edge just before their beat, while the sun and moon circle overhead
and the whole scene rocks gently off level.

One WGSL shader draws every frame, a canvas a little wider than the frame, then the finish splits
red and blue a couple of pixels apart and lightly sharpens it.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, the scene through the finish.
- `src/data.ts`: the four data sets and each bar's slot in them.
- `src/theme.ts`, `src/layout.ts`, `src/timing.ts`: canvas and palette; where the chart, tilt,
  sun, moon and wipe sit; the day clock, beats, bar moves and wipe.
- `src/components/`: the scene shader node and the colour-split finish.
- `src/shaders/`: the scene WGSL, one part per file (drawing helpers, day clock, bar motion, bars,
  axis, backdrop) and `scene.ts`, which joins them.
- `src/lib/`: colour maths and WGSL literals.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 100    # output/frame-100.png
```
