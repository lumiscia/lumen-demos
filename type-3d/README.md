# Type in depth

A 3D type edit, 1920×1080 at 60 fps, 300 frames (5 s) and silent, looping seamlessly. Three
phrases hang in depth, "open slowly", "step inside" and "come round", each in its own room and
palette, among paper petals, picture frames and a ribbon. One camera passes through them all: into
a petal, through a frame and through the o of "round", back to the start. Each room's way out
shows the next room before the camera reaches it. Every event sits on a 150 BPM beat grid.

- `src/main.ts`: renders the film.
- `src/film.ts`: the rooms drawn through one camera, each showing the next through its way out,
  switched on the crossings and grained.
- `src/journey.ts`: the camera's path through the rooms' poses, paced by their beats.
- `src/theme.ts`: canvas, beat grid, palettes, faces and lens.
- `src/rooms/`: one file per room, with its poses, beats, scene and sky.
- `src/components/`: the camera, words, paper cut-outs, the flower, drifting petals, picture
  frames, the ribbon, the skies and the way-out matte.
- `src/shaders/`: the WGSL for the paper and the skies, defined once each in the composition's
  `shaders`.
- `src/lib/`: points in space, the camera's travel, easing and node types.

```sh
pnpm check
pnpm render --frame 120   # output/frame-120.png
pnpm render               # output/render.mp4
```
