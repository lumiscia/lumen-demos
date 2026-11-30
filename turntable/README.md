# Turntable

A product turntable, the kind a shop renders automatically for every product in its catalogue.
The product name, collection, finish and price come from one typed product row in
`src/data.ts`, and the price is formatted in code. The name wraps to two lines and shrinks to fit
when it runs long. The film is 1920×1080, 30 fps, 240 frames (8 s), and it loops: the model turns
exactly once at an even pace, and the copy holds.

The model stands on a shadow-catching floor in front of a 2D studio sweep, so the backdrop stays
seamless. A key light from high front-left and a cool rim from behind shape it, and a ring of
dim lights from almost overhead lays a soft pool of shadow under it, with one light from straight
above for crisp contact under the legs. The render uses AgX tone mapping.

- `src/data.ts`: the product row and its price formatter.
- `src/theme.ts`: canvas, layout, colours and fonts.
- `src/stage.ts`: the studio sweep, the camera, the lights and the turning model.
- `src/copy.ts`: the collection, name, finish swatch and price.
- `src/film.ts`: the composition.

```sh
pnpm check
pnpm render --frame 0     # output/frame-0.png
pnpm render               # output/render.mp4
```

## Model

The model isn't committed. Download it to `output/models/SheenChair.glb`:

```sh
mkdir -p output/models
curl -L -o output/models/SheenChair.glb \
  https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/SheenChair/glTF-Binary/SheenChair.glb
```

[Sheen Chair](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair)
from the Khronos glTF Sample Assets, by Eric Chadwick, © 2020 Wayfair, LLC, licensed
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode). It renders its default
Mango Velvet variant. Lumen doesn't draw `KHR_materials_sheen`, so the velvet renders as a plain
rough fabric.

The product name and price are invented.
