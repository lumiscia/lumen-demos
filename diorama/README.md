# Diorama

Lumen's 3D as pixel art, 1920×1080 at 30 fps, 240 frames (8 s) and silent, looping seamlessly. A
low-poly floating island with a tower, pines and three waterfalls turns a third of a turn while
the sky goes from noon to dusk, night and dawn and back. Three islets drift beside it. The island
is drawn at 160×90 and blown up twelve times, a pixel to a square.

The island is rendered twice from generated glTF models: an unlit key pass whose vertex colours
name each surface's material, and a lit white pass that measures the light falling on it. One
shader paints the art from the two: three tones a material, dithered only near a step, a palette
graded through the hours, streaming falls, glinting pools, a banded starry sky with the sun and
moon, and an ink outline.

- `src/main.ts`: writes the models, then renders the film.
- `src/film.ts`: the two passes painted as pixel art and blown up to the frame.
- `src/theme.ts`: canvas, loop length, materials and the palette by hour.
- `src/scenes/diorama.ts`: the turning, bobbing island drawn as each pass.
- `src/components/`: the camera, the lights, the islets and the pixel-art pass.
- `src/island/`: the island's geometry (land, falls, tower, pines, boulders, islets) and the
  models written from it into `output/models/`.
- `src/shaders/`: the pixel-art WGSL, its palette table and the Oklab conversion.
- `src/lib/`: the mesh builder, the glTF writer, colour maths, the loop angle and node types.

```sh
pnpm check
pnpm render --frame 120   # output/frame-120.png
pnpm render               # output/render.mp4
```
