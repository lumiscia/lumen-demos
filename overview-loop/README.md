# Overview loop

The lumiscia.com landing hero, 1920×1080 at 30 fps, 480 frames (16 s) and silent, looping
seamlessly. The camera tracks one piece of work down a pipeline of wired nodes: a pulse leaves
encode's file and becomes a hexagon that shape draws, rotate turns, repeat copies and colour
paints onto a card. Render prints it as six frames that ride a conveyor into the next encoder's
file, which the next pipeline starts from. The graph paper runs on the landing tiles' shared 8 s
day clock (noon, dusk, night, dawn), each phase wiping in behind a leaning edge.

One WGSL shader draws every frame, then a slight barrel lens with chromatic aberration and a
light sharpen finish it.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, the pipeline through the lens.
- `src/theme.ts`: canvas, loop and day lengths, palette, stations and the looks render prints.
- `src/layout.ts`, `src/timing.ts`: where things sit in the world, and when each beat happens.
- `src/components/`: the pipeline shader node and the lens finish.
- `src/shaders/`: the pipeline WGSL, one part per file (drawing helpers, day clock, stations,
  flow of the work, paper, wires, nodes, mechanisms, the work) and `pipeline.ts`, which joins them.
- `src/lib/`: colour maths and WGSL literals.

```sh
pnpm check
pnpm render --frame 250   # output/frame-250.png
pnpm render               # output/render.mp4
```
