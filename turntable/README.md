# Turntable

A product turntable, the kind a shop renders automatically for every product in its catalogue.
The product name, collection, finish and price come from one typed product row in
`src/product.ts`, and the price is formatted in code. The name wraps to two lines and shrinks to
fit when it runs long. The film is 1920×1080, 30 fps, 240 frames (8 s), and it loops: the model
turns exactly once at an even pace beside the copy.

The model stands on a shadow-catching floor in front of a 2D studio sweep, so the backdrop stays
seamless. A key light from high front-left and a cool rim from behind shape it, and a ring of
dim lights from almost overhead lays a soft pool of shadow under it, with one light from straight
above for crisp contact under the legs. The render uses AgX tone mapping. The copy column sits
on a grid of baselines, so its lines keep their rhythm whatever the row says.

- `src/product.ts`: the `Product` type, the product row and its price formatter.
- `src/theme.ts`: colours and fonts. `src/layout.ts`: canvas, stage position, copy column and
  its baselines. `src/timing.ts`: frame rate and loop length.
- `src/scene/`: the studio sweep (`sweep`), `camera`, `lights`, the turning `model`, and the
  `stage` that renders them on the floor.
- `src/components/`: the copy column's lines: `collection`, `name`, `finish` with its swatch, and
  `price`.
- `src/lib/nodes.ts`: the raster and scene types and the layer stack.
- `src/film.ts`: the composition. `src/main.ts` renders it.

```sh
pnpm check
pnpm render              # output/render.mp4
pnpm render --frame 0    # output/frame-0.png
```

## Model

`media/SheenChair.glb` is the [Sheen Chair](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair)
from the Khronos glTF Sample Assets, by Eric Chadwick, © 2020 Wayfair, LLC, licensed
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode), with its textures re-encoded as JPEG to keep the repository small. It renders its default
Mango Velvet variant. Lumen doesn't draw `KHR_materials_sheen`, so the velvet renders as a plain
rough fabric.

The product name and price are invented.
