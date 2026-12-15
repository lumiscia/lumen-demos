# Boxed

A commercial for Lumen as boxed software. The film runs for 41⅔ seconds at 24 fps in 1920 × 1440. One beat at 144 BPM lasts ten frames.

## Render

Use Node.js 22.12 or later, pnpm and a GPU with Vulkan on Linux or Metal on macOS. Run `pnpm install` at the workspace root, then choose a command.

| Command                                    | File under `boxed/output/`                                     |
| ------------------------------------------ | -------------------------------------------------------------- |
| `pnpm --filter ./boxed arcade`             | `arcade.mp4`, a silent 4× preview of the 40-frame arcade scene |
| `pnpm --filter ./boxed render --frame 250` | `frame-250.png`, the first pickup inside the CRT               |
| `pnpm --filter ./boxed render`             | `render.mp4`, the full film with music                         |
| `pnpm --filter ./boxed score`              | `soundtrack.wav`, an optional rebuild of the score             |

Frame zero starts mid-spin. Use `--frame 220` to see the editor or `--frame 848` for the speed comparison. The last frame is 999.

This example uses Lumen 0.8.1 for GPU rendering and libx264 on the CPU to encode the high-bitrate master. The comparison card reports hardware-encoded exports of the full film.

The workspace also includes a [Remotion version](remotion/) of all 1,000 frames. It shares the artwork and soundtrack. You can render either version independently or compare matching frames side by side.

## Speed comparison

The [comparison card](src/benchmark.ts) shows median export times for the 41.67-second film on a single NVIDIA L40 with 14 vCPUs on 15 December 2026. We timed the cut immediately before replacing the text on this card. The scene still runs from frame 800 through 879.

| Renderer         | Encoder      |   Run 1 |   Run 2 |   Run 3 |      Median |
| ---------------- | ------------ | ------: | ------: | ------: | ----------: |
| Lumen 0.8.3      | Vulkan Video |  6.63 s |  4.78 s |  7.02 s |  **6.63 s** |
| Remotion 4.0.550 | NVENC        | 38.36 s | 37.07 s | 36.84 s | **37.07 s** |

The **5.6×** figure divides Remotion’s median by Lumen’s using unrounded values. Both exports include all 1,000 frames at 1920 × 1440 and 24 fps, with a 20 Mbps H.264 target and AAC audio. The timer covers process launch through exit, including encoding and muxing. We prepared the Lumen graph and Remotion bundle before timing.

Remotion used ANGLE EGL and four workers, the fastest combined setting across two 60-frame excerpts with 4, 8 and 14 workers. Lumen’s first two runs and third run used separate containers on the same GPU. The comparison applies to these implementations of Boxed. We checked the streams and sampled frames visually. The two renderers differ slightly in text, lighting and effects.

## Start with the dolphin

The [editor](src/components/editor.ts) shows the `nodes.merge` call from [arcade.ts](src/shots/arcade.ts). It layers the dolphin over the sunset and uses a gradient mask to fade the sprite below the waterline. In `dolphin(e.frame)`, the frame expression drives the [jump and rotation](src/shots/dolphin.ts). The rings, sparks, splash and score all follow the same clock.

[The sunset](src/components/sunset.ts) places three palm islands and three ridgelines as separate 2D drawings. The [sky and water shaders](src/shaders/sunset.ts) share the sun's position so the reflection follows it. Try changing the last palm's speed from `-80.4` to `-40` pixels per beat, then run the arcade preview to see how its position changes against the hills.

## Inside the film

[film.ts](src/film.ts) switches shots on the [beat timeline](src/timing.ts).

- The printed packaging, monitor, boombox and arcade sprites ship as finished [PNG assets](media/). The film loads them directly. The box, booklet and disc reuse the same image planes across shots.
- Lumen draws the [setup window](src/components/setup.ts), [score counter](src/components/hud.ts), [stickers and end title](src/components/print.ts) with 2D shapes and live text. The [clouds](src/components/clouds.ts) and [islands](src/demos/flight.ts) each have their own position, scale and speed.
- WGSL animates the [product lighting and grid](src/shaders/light.ts), [flight sky and ocean](src/shaders/sea.ts) and [comic halftone](src/shaders/halftone.ts). The [type effects shot](src/demos/kinetic.ts) drives the halftone and text with the same scale and rotation expressions.

| Frames  | Scene                                                                                                | Source                                                                       |
| ------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 0–159   | Six image planes form each carton. A two-sided disc reveals the monitor through its transparent hub. | [packaging.ts](src/components/packaging.ts) · [unbox.ts](src/shots/unbox.ts) |
| 160–199 | Moving clouds, monitor, curved desktop and installer                                                 | [computer.ts](src/shots/computer.ts)                                         |
| 200–239 | TypeScript editor and Run button                                                                     | [editor.ts](src/components/editor.ts)                                        |
| 240–279 | Dolphin jumping through rings                                                                        | [arcade.ts](src/shots/arcade.ts)                                             |
| 280–799 | Thirteen demos, including glyph animation, paths and a biplane flying over layered islands           | [reel](src/demos/index.ts) · [flight.ts](src/demos/flight.ts)                |
| 800–879 | Render speed comparison                                                                              | [comparison.ts](src/shots/comparison.ts)                                     |
| 880–999 | Back cover, source announcement and price sticker                                                    | [end.ts](src/shots/end.ts)                                                   |

[finish.ts](src/components/finish.ts) adds glow, lens distortion, ordered dithering, scan lines and a vignette. The pixel grid grows coarser on cuts.

## Soundtrack

[track.ts](src/track.ts) takes four beats from the intro of [soundtrack.wav](media/soundtrack.wav) for the editor, adds a [click](soundtrack/samples/Menu__003.wav) when Run is pressed and reprises eight beats of the flight theme for the comparison. The [boombox](src/demos/radio.ts) measures three frequency bands in its four-beat excerpt. The reader expects the exporter’s 48 kHz stereo 16-bit PCM format with a 44-byte header.

The optional [score project](soundtrack/export.ts) combines synthesized instruments and [14 CC0 samples](soundtrack/samples/README.md). Running `score` writes a new mix under `output/`. To use it in the film, copy that mix to `media/soundtrack.wav`.
