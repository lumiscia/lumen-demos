# Cross-renderer benchmark

Lumen, Remotion, HyperFrames and fframes each render the same short 1920×1080, 30 fps compositions through their own CLI. The aim is a fair comparison that also finds where Lumen is _worse_, so there is no single headline workload: every section stresses something different, every tool is measured as its CLI ships and again with its own performance options, and the least-encoded output each tool offers is timed next to the H.264 target.

## Layout

- `workload/` holds the shared `Adapter` contract, the section specs and the scene definitions the browser projects and Lumen both read.
- `lumen/`, `remotion/`, `hyperframes/` and `fframes/` are ordinary projects for each tool. Each has an `src/adapter.ts` with `prepare`, `render`, `still` and `describe`.
- `src/` is the harness. It only talks to the renderer adapters.

## Sections

Each section is its own composition and its own timed render.

- `motion`: flat shapes and text moving on eased paths.
- `video`: decoded video clips with crossfades and a moving panel.
- `effects`: per-pixel effects such as gradients, blur, shadows and blends.
- `type`: text layout and animated type.
- `scale`: a large number of animated elements.
- `3d`: a lit 3D scene with a moving camera.
- `startup`: one second of almost nothing, so launch, load and encoder setup dominate.

Each section's `summary` in `workload/src/sections/<id>/index.ts` says exactly what it draws, and `report.md` repeats it above that section's table.

## Usage

Run from the repository root with Node 22.12+ and pnpm. Run the heavy commands when the machine's other rendering work has stopped.

```sh
pnpm install
pnpm bench prepare                       # build every tool's project, outside timing
pnpm bench stills                        # render the same frames with each tool and compare them
pnpm bench tune --lane video --lane frames
pnpm bench run --tier default --tier tuned --lane video --lane frames --runs 3
pnpm bench quality                       # SSIM and PSNR of the latest session
```

- `--tool`, `--section`, `--tier` and `--lane` are repeatable and limit any command. `run` and `tune` default to `--lane video`, and `run` to `--tier default`.
- `run --tier tuned` refuses unless `pnpm bench tune` ran for the same sources, core count, prepared renderers, tools, sections and lanes. A tuned-only run still renders Lumen once at its default, which stands in for its tuned tier.
- `tune --workers 1,2,4` replaces the default sweep and `tune --runs <n>` takes the median of `n` renders per count.
- `quality --every <n>` samples every `n`th frame (default 5) and `--session <name>` picks a session under `runs/` (default: the latest).
- `BENCH_OUTPUT=/absolute/dir` moves all output (default `bench/output/`). `BENCH_FFMPEG` and `BENCH_FFPROBE` select the FFmpeg used by HyperFrames, the quality pass and verification. Remotion keeps its bundled encoder; Lumen keeps its linked libraries.

The source fingerprint covers `bench/`, the fonts and the lockfile. Preparation, `tuned.json` and every run must match it, and each tool's `describe` (versions, browser, encoder, the Lumen binary's SHA-256 and linked libraries) must match what it was prepared with. Otherwise `run`, `tune` and `stills` refuse; prepare (and tune) again.

## Tiers

- **default**: each CLI with only the flags that fix the output target (H.264 via libx264, CRF 18, preset medium, yuv420p, no audio, 30 fps, SDR). Worker count, image format, JPEG quality, hardware acceleration and GL are each tool's own defaults.
- **tuned**: default plus the tool's own performance options: the fastest worker count `pnpm bench tune` found, plus GPU GL for the browsers. Lumen has no worker or GL option (`lumen render --help`), so its tuned tier equals its default. It is not rendered twice; the report shows it as `= default`.

`pnpm bench tune` sweeps 1, 2, 4, 8 and 16 workers (capped at the core count) per section, tunable tool and lane, one tuned-tier render each from an empty workspace cache, in an order that rotates with each repetition, and keeps the fastest in `$BENCH_OUTPUT/tuned.json`. Sweeps run under whatever load the machine has; a noisy sweep can pick a poor count, so rerun it on a quiet machine.

### Flags per tool

`<section>` is the prepared composition. Inputs (fonts, media root, bundle and project paths) are omitted.

| Tool        | default / video                                                                                                    | default / frames                                                                            | tuned adds                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------------ |
| Lumen       | `render -o out.mp4 --encoder libx264 --crf 18 --preset medium`                                                     | `render -o dir/%d.png`                                                                      | nothing                        |
| Remotion    | `render … out.mp4 --codec=h264 --crf=18 --x264-preset=medium --pixel-format=yuv420p --muted`                       | `render … dir --sequence --image-format=png`                                                | `--concurrency=<n> --gl=angle` |
| HyperFrames | `render <section> --output out.mp4 --fps 30 --format mp4 --quality standard --crf 18 --sdr --page-motion-blur off` | `render <section> --output dir --fps 30 --format png-sequence --sdr --page-motion-blur off` | `--workers <n> --browser-gpu`  |

Remotion's default is 8 workers on this 16-core machine and HyperFrames' is `auto`. HyperFrames' `--quality standard` is libx264 medium in this release, and `--crf` replaces its rate factor.

### fframes setup and workload

The adapter pins fframes and its Skia backend to stable 1.4.4 (upstream commit
`8309eb9c90d8fd38e21999422994394cc471cb1b`). Preparation generates Rust from the shared
TypeScript workload and compiles the release binary with Cargo and the checked-in lockfile.
Frame positions, animation, video decode, SVG conversion, 3D rasterization and output happen
in the timed process.

On Linux, install Rust, a C toolchain with clang and NASM, Vulkan with a working driver,
and development files for x264, FreeType and Fontconfig. The prebuilt Linux FFmpeg
archive for this release expects x264 ABI 163. For a different ABI, set
`FFMPEG_FORCE_BUILD=1` on the first build with an empty Cargo target directory. If x264 is in a custom prefix, set `PKG_CONFIG_PATH` and
`LIBRARY_PATH` for the build and `LD_LIBRARY_PATH` for runs as needed. FFmpeg is linked by
fframes. The command uses libx264 with the harness's CRF and preset and tags the video BT.709.
Use `--tool fframes` on prepare, tune, run, stills or quality. Add `--tool lumen --tool fframes`
in that order to stills for SSIM against Lumen.

The fframes executable accepts `<section> video out.mp4 libx264 18 medium` or
`<section> frames dir`. The tuned tier appends the selected worker count.

The default uses Skia's Vulkan pipeline configuration. The tuned tier sets the native thread
pool size, which controls video pipeline workers and preview conversion threads. In the
frames lane, fframes caps preview conversion at four threads. fframes decodes video and
encodes H.264 on the CPU. It uses Skia Vulkan to draw and the same Vulkan device through
wgpu for the 3D scene when available. It prints the 3D path in each render log.

| Section | fframes implementation and known differences                                                                                                                                                                                                                                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Motion  | Shared vector layers, transforms, easing and text built with native SVG.                                                                                                                                                                                                                                                                                                                                     |
| Video   | Shared Veo clips decoded by fframes, centre crops, rounded slide-in panel, crossfade, half-speed playback and overlays. Source time is sampled on the 24 fps grid.                                                                                                                                                                                                                                           |
| Effects | SVG gradients, Gaussian blur, drop shadows, circular clip, gradient-filled glyphs, and multiply and screen blends. Gradient-filled glyphs replace the separate text mask and strip raster pass.                                                                                                                                                                                                              |
| Type    | Shared text and fonts, fframes line wrapping and shaping, and independent SVG glyph transforms. Wrap points, baselines and advances can differ.                                                                                                                                                                                                                                                              |
| Scale   | All 2,000 shapes, with shared motion and palette expressions. The fframes scene uses separate SVG shapes.                                                                                                                                                                                                                                                                                                    |
| 3D      | SheenChair GLB, shared camera and animated primitive geometry, directional shadows and extruded Geist type. Preparation bakes the required base-color UV transforms in a copy of the GLB. The importer uses one UV set for all maps and does not implement the chair’s sheen extension, so independent normal/AO UVs and the fabric sheen differ. Lighting, tone mapping and bevel tessellation also differ. |
| Startup | Shared one-second background and title.                                                                                                                                                                                                                                                                                                                                                                      |

### GPU GL on the development machine

This is an AMD Radeon 780M (RADV) on Linux; check yours.

- **Remotion** with no `--gl` runs Chrome's default: WebGL reports SwiftShader, so software. `--gl=angle` and `--gl=vulkan` report ANGLE on the Radeon over Vulkan/RADV; `--gl=swangle` is SwiftShader again, and `--gl=egl` and `--gl=angle-egl` give no WebGL at all in Remotion's headless shell. The tuned tier uses `angle`. Remotion prints no adapter in its logs; this was checked by launching the same Chrome with Remotion's flags and reading the WebGL renderer string.
- **HyperFrames** probes the GPU by default (`--browser-gpu` is `auto`) and already picked the Radeon through ANGLE on EGL (`radeonsi`). `--browser-gpu` forces that; the log line `browserGpuMode probe → hardware` and `Browser launched (… gl=--use-gl=angle --use-angle=gl-egl …)` are copied into the report. So its tuned tier differs from default in worker count only on this machine.
- **Lumen** renders natively on the GPU and prints no adapter line.
- A GL flag certainly matters for WebGL content (the `3d` section). Whether Chrome's DOM and CSS rasterization moves to the GPU with it was not checked, so do not assume it speeds up the other sections.

## Lanes

- **video**: the H.264 MP4 above, verified with FFprobe: H.264, yuv420p, 1920×1080, the exact frame count, 30 fps and the section's duration.
- **frames**: no video encoding, to compare raw render speed. Each tool writes one PNG per frame into a directory, the least-encoded image output it has. Verification counts the PNGs and reads every header for the 1920×1080 size.

What remains in the frames lane, and differs per tool:

- **PNG compression** (zlib) of every frame, done by each tool's own library on its own thread layout.
- **Lumen** writes RGBA `dir/0000.png…` from its GPU readback.
- **Remotion** captures PNG screenshots through Chrome (`--sequence --image-format=png`) and writes them as RGB.
- **HyperFrames** captures with an alpha channel (the PNG colour type, RGB or RGBA, is recorded per run in `results.json`). Its video lane streams frames to FFmpeg using Chrome's `beginframe` capture, but `png-sequence` switches to screenshot capture with an alpha channel, so this lane also times a different capture mode, not just a missing encoder.
- HyperFrames' PNGs keep transparency, so a section must paint its background on a stage element, not on `html` or `body`, or its frames come out transparent and score near zero against the other tools.
- **fframes** writes RGBA PNGs using its native preview rasterizer and PNG writer. SVG tree conversion can run ahead on multiple threads. One Skia context draws the frames and the writer saves each PNG before the next draw.
- A PNG is lossless, but the frames of different tools are not pixel-identical: text antialiasing, colour handling and rasterizers differ (see quality).

### Tool-reported figures

Each run also keeps what the tool says about itself, labelled by source:

- Lumen: the `render complete … bind_ms= render_ms= readback_ms= encode_*_ms=` line (video lane; the frames lane prints none).
- HyperFrames: the `[Render:trace]` phase durations (compile, capture, assemble…). Capture and encode overlap when it streams.
- Remotion prints no timings. The harness timestamps its `Rendered n/N` and `Encoded n/N` progress lines instead and marks them `harness-observed`.

These are the tools' own accounting, with their own definitions of a phase. They explain a result but do not replace the wall time.

## Metrics

Per run: **wall seconds** (just before spawning the tool's CLI as a fresh process to its exit), **fps** (frames over wall time), **CPU seconds** (user plus system of the whole process tree, including every Chrome child and FFmpeg) and **peak RSS** (the largest summed resident set of the tree).

- Each render runs in its own cgroup when the harness can create one under its own (cgroup v2 with a delegated or user-owned cgroup), and CPU comes from its `cpu.stat`, which counts every descendant including orphaned ones. Otherwise CPU falls back to the shell's `times`, which counts only descendants reaped through the shell and can undercount browser trees that kill their children; `cpuSource` in `results.json` records which. The shell is not counted in RSS.
- Peak RSS is sampled from `/proc` every 50 ms and sums every process in the tree. Shared pages (Chrome's shared memory, shared libraries) count once per process, so browser tools read high, and a spike shorter than the interval is missed. `getrusage` max RSS would cover only one process.
- GPU busy is the whole machine's `gpu_busy_percent` (amdgpu), mean and max over the samples. It is not attributed to the process, so other work on the machine shows up in it. It is not available without that counter.

## Quality

`pnpm bench quality` is untimed and runs on the first verified video-lane MP4 and the first verified frames of each cell a session kept; encoding is deterministic per cell, so later repetitions are not compared:

- **encode**: each tool's video-lane MP4 against its own lossless frames of the same tier, so SSIM and PSNR show what the encoder and pixel-format conversion cost.
- **vs Lumen**: each tool's lossless frames against Lumen's, so SSIM and PSNR show cross-tool parity.

This FFmpeg has no libvmaf, so the metrics are SSIM and PSNR, both computed in RGB over R, G and B. Every `--every`th frame is compared (default 5). The MP4 is decoded with its own colour tags, so an untagged or mismatched BT.601/709 file shows as lower PSNR. `stills` uses the same SSIM on single frames.

## Reports

`runs/<timestamp>-<id>/` holds the MP4s, frames, logs, controlled cache directories, `results.json`, `quality.json` (after `quality`) and `report.md`. `results.json` records every run: section, tool, tier, lane, cache phase, workers, metrics, tool-reported phases, exact command and verification. `report.md` (also printed after `run` and `quality`) has one table per section with a row per lane, tier and tool: cold seconds, warm median seconds, fps, CPU seconds, peak RSS in MB (10^6 bytes), and quality where it ran. Machine, GPU inventory, versions, Lumen binary SHA and renderer environment are in `results.json`. Nothing is invented or checked in.

Frame directories are kept only for the first verified run of each cell to save disk; later ones are deleted after verification.

## Methodology

- Runs are sequential. Within each section and repetition the tools of each tier and lane run back to back, and the starting tool rotates with the repetition.
- **Cold workspace**: a fresh process with empty harness-owned `TMPDIR` and `XDG_CACHE_HOME` for that section, tool, tier and lane. **Warm workspace**: a fresh process reusing them from that cell's previous verified run. `--cache mixed` runs one cold repetition then warm ones; `--cache fresh` makes every repetition cold. Three runs give two warm samples.
- Prepared bundles and downloaded browsers stay available in both phases. Nothing is claimed about cold OS or GPU caches, persistent shader caches or in-process warmth. Every renderer process and GPU context is new.
- Failed or invalid output stops the run and keeps a partial report.

## Limitations

- **Encoders differ.** Matching flags do not make equal encoders: Remotion uses its bundled FFmpeg, HyperFrames the system FFmpeg and Lumen and fframes their linked libraries, with different versions, threading, colour conversion and pipeline overlap. The video lane measures each tool end to end, not the encoder alone.
- **The frames lane still encodes.** PNG compression remains in every tool's time, and HyperFrames' frames lane uses a different capture path (see above).
- **Tuned is not always faster.** The browser tuned tiers request GPU GL, and `tune` sweeps workers only. GL helps WebGL (3D) but slows Remotion's PNG frames lane in the DOM sections, where its default tier can beat its tuned one; read both tiers.
- **GPU against CPU.** Lumen rasterizes on the GPU. The browsers' DOM rasterization may stay on the CPU even with a GL flag, and the default Remotion runs software GL. Worker counts and CPU time are not normalized, so a faster wall time may use far more CPU and memory: read the CPU and RSS columns with it.
- **DOM against canvas.** Remotion and HyperFrames draw sections as DOM and CSS (some WebGL or canvas), while Lumen draws a scene graph natively.
- **Different pixels.** Text rasterization and antialiasing differ between native and browser; the parity SSIM shows by how much. Structural verification does not prove visual equality: look at representative frames.
- **Short runs are noisy.** Short sections are dominated by process start. Use `--runs 3` or more, keep other work off the machine, and treat a single sweep or run as indicative.
- **Sampling.** Peak RSS is a 50 ms sample, and the GPU counter is system-wide.
- The numbers are for the machine they ran on.

## Official API references

- Remotion: [CLI render](https://www.remotion.dev/docs/cli/render), [`--gl`](https://www.remotion.dev/docs/gl-options), [CLI still](https://www.remotion.dev/docs/cli/still).
- HyperFrames: [CLI render and snapshot](https://github.com/heygen-com/hyperframes/blob/main/docs/packages/cli.mdx), [compositions](https://github.com/heygen-com/hyperframes/blob/main/docs/concepts/compositions.mdx). Preset and flag mappings were checked in the pinned installed package; live docs can differ.
- Lumen: `lumen render --help`.
- fframes: [fframes 1.4.4 API](https://docs.rs/fframes/1.4.4/fframes/).
