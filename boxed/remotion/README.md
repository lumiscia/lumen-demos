# Boxed in Remotion

This is a second implementation of [Boxed](../). Both films start mid-spin, run for 1,000 frames at 24 fps and use the same 1920 × 1440 canvas. Remotion draws the scenes from the original artwork, fonts and audio. Only the comparison command reads a Lumen render.

## Render

Use Node.js 22.12 or later, pnpm, FFmpeg on your PATH and a WebGL2-capable browser environment. Run `pnpm install` at the workspace root, then run these commands from `boxed/remotion`.

| Command                       | Result                                                             |
| ----------------------------- | ------------------------------------------------------------------ |
| `pnpm studio`                 | Open the composition in Remotion Studio                            |
| `pnpm render --frame 250`     | Write the arcade scene to `output/frame-250.png`                   |
| `pnpm render`                 | Export `output/render.mp4` with H.264 video and AAC audio          |
| `pnpm compare 30 215 250 760` | Write matching frames to `output/compare/`, with Lumen on the left |

The local export uses libx264 at CRF 16. Pass `--concurrency 6` to limit parallel browser tabs. For comparisons, first render the [Lumen master](../README.md#render) or supply an existing one with `--reference /path/to/render.mp4`.

## Inside the port

[film.tsx](src/film.tsx) places the cuts and audio clips on the [beat clock](src/timing.ts). The [arcade](src/scenes/computer/arcade.tsx) and [13 reel shots](src/demos/reel.tsx) use the same ten frames per beat as the original. The [radio](src/demos/radio.tsx) reads its levels from the shared WAV.

The 2D scenes use React, CSS and SVG. Three.js draws the [packaging](src/parts/packaging.ts) and [plane](src/demos/biplane.ts). The sea and plane stay mounted as the FLY mask clears. WebGL draws the animated backgrounds.

The [CRT finish](src/scenes/finish.tsx) waits for Chrome to paint the scene and glow, then feeds that live image to a [WebGL shader](src/shaders/crt.ts). Lens distortion, color separation, pixelation, dithering, scan lines and the vignette share one pass. Browsers without HTML-in-Canvas use the [SVG version](src/scenes/svg-finish.tsx).

[Staging](scripts/stage.ts) copies the shared media and generates reusable [lens displacement maps](scripts/maps.ts) for the monitor, reel and SVG fallback with FFmpeg. The maps store sample offsets only. Run one command at a time because each rebuilds `output/public/`.

Expect small differences in type rasterization, lighting, motion blur, lens distortion and audio fades. The two versions share the [timing figures](../src/benchmark.ts) from the [full-film benchmark](../README.md#speed-comparison).
