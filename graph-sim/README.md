# Graph sim

A lumiscia.com landing tile, 1920×1080 at 30 fps, 240 frames (8 s) and silent, looping
seamlessly. A chain of Fourier circles draws a flower while the tip's height scrolls out along a
plot beside it, each circle's share drawn under the sum in its own colour. The loop is one day on
the landing tiles' shared clock: noon, dusk, night and dawn each have their own flower, from three
petals to six, and the next one's colours wipe across the frame behind a leaning edge as the
flower morphs into it.

Every circle turns a whole number of times per trace, and each flower's frequencies are one more
than a multiple of its petal count, which gives it its petals; morphing scales each circle from one
flower's radius to the next's. The tip runs round the flower twice a loop.

One WGSL shader draws every frame, then a slight barrel lens with chromatic aberration and a light
sharpen finish it. Each workgroup works out the flower's outline and the chain's joints once in
shared memory, and each pixel measures itself against them.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition, the graph through the lens.
- `src/data.ts`: the four flowers and the circles, radii and phases the shader draws from them.
- `src/theme.ts`, `src/layout.ts`, `src/timing.ts`: canvas, palette and strokes; where things
  sit; the day clock, morph, wipe and scroll.
- `src/components/`: the graph shader node and the lens finish.
- `src/shaders/`: the graph WGSL, one part per file (drawing helpers, day clock, Fourier series,
  flower, chain, axes, plot) and `graph.ts`, which joins them.
- `src/lib/`: colour maths and WGSL literals.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 100    # output/frame-100.png
```
