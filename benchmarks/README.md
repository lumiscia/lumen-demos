# Cross-renderer benchmark

The same deterministic **60-second, 1920×1080, 30 fps / 1800-frame** workload runs through real Lumen, Remotion, and HyperFrames adapters. A seamless twelve-second cycle of four three-second shots plays five times. Each shot's colour field peels in as a staircase from the right and knocks the previous shot's cards off. Three cards eject from a shared slot with back-eased overshoot and ride the field. Each card then releases a punched chip that arcs into a tally row, and that row advances one group per shot across the loop. There are 150 authored layers (rectangles, rounded rectangles, ellipses and text; 36 per shot plus six shared). Identical local Geist, Geist Mono, and Instrument Serif fonts; paper/ink/orange/blue/lime; no blur, audio, decoding, or network assets.

## Usage

Run from the repository root with Node 22.12+ and pnpm:

```sh
pnpm install
pnpm bench:check
pnpm bench:prepare
# Full renders: wait until the machine's other rendering work has stopped.
pnpm bench --runs 3
```

Preparation exports Lumen JSON, downloads managed Chrome binaries, builds Remotion, and generates/lints HyperFrames, **outside timing**. It requires an existing release `../lumen-oss/target/release/lumen-local` (or `LUMEN_LOCAL_BIN`), system FFmpeg/FFprobe, and the existing native library discovery (`LUMEN_FFMPEG_LIB_DIR` when needed). It never rebuilds the engine.

Independent reruns:

```sh
pnpm bench:lumen --runs 3
pnpm bench:remotion --runs 3
pnpm bench:hyperframes --runs 3
# Required standalone TypeScript entrypoints:
pnpm exec tsx scripts/benchmark/lumen.ts --runs 3
pnpm exec tsx scripts/benchmark/remotion.ts --runs 3
pnpm exec tsx scripts/benchmark/hyperframes.ts --runs 3
pnpm exec tsx scripts/benchmark/all.ts --runs 3
```

`pnpm bench:prepare --tool lumen` (or `remotion`, `hyperframes`) prepares one adapter. Fingerprints reject stale sources, dependencies, fonts, or native binaries; prepare again after changes. Default `--cache mixed` means one cold workspace run then warm workspace repetitions. `--cache fresh` empties controlled directories before every repetition. Three runs provide two warm samples; increase repetitions for stronger estimates.

`BENCH_FFMPEG=/absolute/path/to/ffmpeg` selects HyperFrames' executable. `BENCH_FFPROBE=/absolute/path/to/ffprobe` selects verification and HyperFrames probing. Remotion keeps its bundled encoder; Lumen keeps its linked libraries.

Native stills, without benchmark timing:

```sh
pnpm --filter ./benchmark export
pnpm --filter ./benchmark render --frame 69
pnpm --filter ./benchmark render --frame 81
```

Benchmark artifacts stay in `output/benchmark/`; stills go to `benchmark/output/`. `prepared/` contains generated adapters; each `runs/<timestamp>-<id>/` contains MP4s, logs, controlled cache directories, Remotion encoder arguments, and `results.json`. No persistent preview server is needed.

## Methodology

A sample measures wall time immediately before spawning a **fresh renderer process** through process exit: startup, assets/fonts, rendering/capture, encode, and mux. Installation, export/bundling, machine probing, artifact validation, and report generation are excluded. All-tools runs are sequential and rotate starting order each repetition: Lumen/Remotion/HyperFrames, Remotion/HyperFrames/Lumen, HyperFrames/Lumen/Remotion.

Target: MP4, software libx264, medium, CRF 18, yuv420p, no audio. Both browser tools use one capture worker and JPEG quality 100; Lumen uses native pixels. Installed HyperFrames 0.8.225 maps `standard` to medium/18. Encoder libraries, internal threading, pipeline overlap, color conversion, capture methods, and browser versions differ. Matching flags **do not establish encoder binary parity**. This measures end-to-end tool performance, not isolated rasterizer throughput or equal resource usage.

After each render, untimed FFprobe checks nonempty H.264/yuv420p output, 1920×1080, **exactly 1800 decoded frames**, 30 fps, and 60 seconds within one frame. Missing/invalid artifacts fail immediately, retain an incomplete report, and contribute no FPS/summary sample.

Reports record hardware/OS/CPU/GPU diagnostics (including unavailable commands), package/browser/encoder versions, Lumen binary SHA/source revision/dirty paths/linked libraries, relevant renderer environment, source fingerprint, encoder intent, run order, cache state, exact commands, outputs, raw wall seconds/FPS, and FFprobe data. Verified samples are grouped by tool/cache phase with count, min/max/mean/median, sample standard deviation, and FPS from median wall time. No results are invented or checked in.

## Cache definitions and limits

- **Cold workspace:** fresh process with empty harness-owned `TMPDIR` and `XDG_CACHE_HOME`.
- **Warm workspace:** fresh process reusing those directories from that tool's preceding verified run in the session.

Prepared bundles/downloaded browsers remain available in both phases. Tools may ignore those directories or delete temporary data/profiles on exit. This protocol makes **no claim** about cold OS/GPU caches, persistent shader/tool caches, or retained in-process warmth. Every renderer process and GPU context is new.

The common numeric AST evaluates the same geometry/eased trajectories in both browser adapters and compiles to native Lumen expressions, including fractional time samples. Grouped cards are composed in the AST (every child carries its parent's pivot, rotation and scale), so each adapter draws flat, top-left-pivoted layers. HyperFrames uses a paused registered GSAP timeline; its tweened property setter applies transforms during suppressed-callback seeks. Generated HTML belongs only to the browser adapter; Lumen uses an actual native graph.

Text rasterization/antialiasing can differ. GPU inventory does not prove the renderer's selected adapter; inspect logs. Structural validation does not prove visual equality: inspect representative frames before publishing results. A repeating moderate-layer workload cannot establish universal performance.

## Official API references

- Remotion: [bundle](https://www.remotion.dev/docs/bundler/bundle), [selectComposition](https://www.remotion.dev/docs/renderer/select-composition), [renderMedia](https://www.remotion.dev/docs/renderer/render-media).
- HyperFrames: [CLI](https://github.com/heygen-com/hyperframes/blob/main/docs/packages/cli.mdx), [compositions](https://github.com/heygen-com/hyperframes/blob/main/docs/concepts/compositions.mdx), [GSAP registry/seeking](https://github.com/heygen-com/hyperframes/blob/main/docs/guides/gsap-animation.mdx). Exact preset/JPEG mappings were checked in the pinned installed package; live docs can differ.
