# Cross-renderer benchmark

The same deterministic **60-second, 1920×1080, 30 fps / 1800-frame** workload runs through Lumen, Remotion and HyperFrames, each driven by its own CLI. A seamless twelve-second cycle of four three-second shots plays five times. Each shot's colour field peels in as a staircase from the right and knocks the previous shot's cards off. Three cards eject from a shared slot with back-eased overshoot and ride the field. Each card then releases a punched chip that arcs into a tally row, and that row advances one group per shot across the loop. There are 150 authored layers (rectangles, rounded rectangles, ellipses and text; 36 per shot plus six shared). Identical local Geist, Geist Mono, and Instrument Serif fonts; paper/ink/orange/blue/lime; no blur, audio, decoding, or network assets.

## Layout

Each renderer gets an ordinary project for that tool, and all three read one workload:

- `workload/` is the scene: a small numeric AST of every layer's geometry and eased motion, which the browser projects evaluate per frame and Lumen compiles to native expressions. It also holds the `Adapter` contract and the shared encoder target.
- `lumen/` is a Lumen composition package. `pnpm export` and `pnpm render` work as in any composition.
- `remotion/` is a Remotion project (`src/index.ts`, `remotion.config.ts`). `pnpm studio` opens it and `pnpm render` renders it.
- `hyperframes/` builds a HyperFrames project: the layers as HTML posed by a paused GSAP timeline. `pnpm preview` and `pnpm render` build it first.
- `src/` is the harness. It only talks to the three `src/adapter.ts` files: `prepare` builds a project, `render` is the timed command, `still` renders one frame, and `describe` reports the renderer.

## Usage

Run from the repository root with Node 22.12+ and pnpm:

```sh
pnpm install
pnpm bench prepare            # build all three projects, outside timing
pnpm bench stills             # render the same frames with each tool and compare them
# Full renders: wait until the machine's other rendering work has stopped.
pnpm bench run --runs 3
```

`--tool lumen` (or `remotion`, `hyperframes`, repeatable) limits any command to some tools. Preparation exports and checks the Lumen JSON, ensures each browser tool's managed Chrome, bundles Remotion with its CLI, and generates and lints the HyperFrames project. It needs a release `../lumen-oss/target/release/lumen-local` (or `LUMEN_LOCAL_BIN`), system FFmpeg/FFprobe, and FFmpeg's libraries for Lumen (`LUMEN_FFMPEG_LIB_DIR` when needed). It never rebuilds the engine.

The source fingerprint covers `bench/`, the fonts, tooling and the lockfile, and each tool's `describe` (package versions, browser, encoder, the Lumen binary's SHA-256 and linked libraries) must match what it was prepared with; otherwise run and stills refuse, and you prepare again. Default `--cache mixed` means one cold workspace run then warm workspace repetitions. `--cache fresh` empties controlled directories before every repetition. Three runs provide two warm samples; increase repetitions for stronger estimates.

`pnpm bench stills --frame 69 --frame 114` picks the frames; the defaults span all four shots and the last frame. Each frame of each tool lands in `bench/output/stills/`, with SSIM against Lumen in the console and a `sheet.png` contact sheet (a row per frame, a column per tool). Text antialiasing differs between native and browser rasterizers, so expect SSIM a little below 1 with geometry that lines up exactly.

`BENCH_FFMPEG=/absolute/path/to/ffmpeg` selects HyperFrames' encoder and the stills comparison. `BENCH_FFPROBE=/absolute/path/to/ffprobe` selects verification and HyperFrames probing. Remotion keeps its bundled encoder; Lumen keeps its linked libraries.

Everything is written under `bench/output/`: `prepared/<tool>/` holds the built projects and `manifest.json`, `stills/` the comparisons, and each `runs/<timestamp>-<id>/` the MP4s, logs, controlled cache directories and `results.json`.

## Methodology

A sample measures wall time immediately before spawning the tool's own render CLI as a **fresh process** (`lumen-local`, `remotion render` on the prepared bundle, `hyperframes render` on the prepared project) through process exit: startup, assets/fonts, rendering/capture, encode, and mux. Installation, export/bundling, machine probing, artifact validation, and report generation are excluded. All-tools runs are sequential and rotate starting order each repetition: Lumen/Remotion/HyperFrames, Remotion/HyperFrames/Lumen, HyperFrames/Lumen/Remotion.

Target: MP4, software libx264, medium, CRF 18, yuv420p, no audio. Both browser tools use one capture worker and JPEG quality 100; Lumen uses native pixels. Installed HyperFrames 0.8.225 maps `standard` to medium/18. Encoder libraries, internal threading, pipeline overlap, color conversion, capture methods, and browser versions differ. Matching flags **do not establish encoder binary parity**. This measures end-to-end tool performance, not isolated rasterizer throughput or equal resource usage.

After each render, untimed FFprobe checks nonempty H.264/yuv420p output, 1920×1080, **exactly 1800 decoded frames**, 30 fps, and 60 seconds within one frame. Missing/invalid artifacts fail immediately, retain an incomplete report, and contribute no FPS/summary sample.

Reports record hardware/OS/CPU/GPU diagnostics (including unavailable commands), package/browser/encoder versions, Lumen binary SHA/source revision/linked libraries, relevant renderer environment, source fingerprint, encoder intent, run order, cache state, exact commands, outputs, raw wall seconds/FPS, and FFprobe data. Verified samples are grouped by tool/cache phase with count, min/max/mean/median, sample standard deviation, and FPS from median wall time. No results are invented or checked in.

## Cache definitions and limits

- **Cold workspace:** fresh process with empty harness-owned `TMPDIR` and `XDG_CACHE_HOME`.
- **Warm workspace:** fresh process reusing those directories from that tool's preceding verified run in the session.

Prepared bundles/downloaded browsers remain available in both phases. Tools may ignore those directories or delete temporary data/profiles on exit. This protocol makes **no claim** about cold OS/GPU caches, persistent shader/tool caches, or retained in-process warmth. Every renderer process and GPU context is new.

The common numeric AST evaluates the same geometry/eased trajectories in both browser adapters and compiles to native Lumen expressions, including fractional time samples. Grouped cards are composed in the AST (every child carries its parent's pivot, rotation and scale), so each adapter draws flat, top-left-pivoted layers. HyperFrames uses a paused registered GSAP timeline; its tweened property setter applies transforms during suppressed-callback seeks. Generated HTML belongs only to the browser adapter; Lumen uses an actual native graph.

Text rasterization/antialiasing can differ. GPU inventory does not prove the renderer's selected adapter; inspect logs. Structural validation does not prove visual equality: inspect representative frames before publishing results. A repeating moderate-layer workload cannot establish universal performance.

## Official API references

- Remotion: [CLI bundle](https://www.remotion.dev/docs/cli/bundle), [CLI render](https://www.remotion.dev/docs/cli/render), [CLI still](https://www.remotion.dev/docs/cli/still).
- HyperFrames: [CLI render and snapshot](https://github.com/heygen-com/hyperframes/blob/main/docs/packages/cli.mdx), [compositions](https://github.com/heygen-com/hyperframes/blob/main/docs/concepts/compositions.mdx), [GSAP registry/seeking](https://github.com/heygen-com/hyperframes/blob/main/docs/guides/gsap-animation.mdx). Exact preset/JPEG mappings were checked in the pinned installed package; live docs can differ.
