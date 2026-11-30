# Launch

A 27.6 s, 1920×1080 launch film in cut paper. A dot stretches into a line, and two quick runs of motion studies follow: dashes, rings, a bouncing ball, morphing layers, tiles, a falling pile, cloth, contours, overprinted inks and more. Then a marble run lights every lamp it passes, a recap flashes back through the shots faster and faster, and the release title rises into place.

Each shot is its own template, and the film plays one cut at a time through a `switch`. Shapes are drawn with Lumen's 2D drawing nodes, so a shot's paper and shadows rasterize in one `render_2d` pass, and repeated pieces (tiles, bars, spokes, confetti) are `instance_2d` copies of one drawing.

- `src/theme.ts`: canvas, palette, faces and the release number.
- `src/edit.ts`: the cut list and which shots are cut paper.
- `src/film.ts`: the composition: cuts, the switch and the paper fibre over it.
- `src/shots/`: one file per shot. `src/shots/marble/` is the marble run, simulated in `src/lib/marble/`.
- `src/components/`: drawing and raster helpers, confetti and the paper finish.
- `src/lib/`: path data, colour picking and a seeded generator.

```sh
pnpm render                # output/render.mp4
pnpm render --frame 120    # output/frame-120.png
```
