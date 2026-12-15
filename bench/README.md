# Cross-renderer benchmark

Lumen, Remotion, HyperFrames and fframes each render the same 1920×1080, 30 fps compositions through their own CLI. The aim is a fair comparison that also finds where Lumen is _worse_, so there is no single headline workload: every section stresses something different, every tool is measured as its CLI ships and again with its own performance options, and the least-encoded output each tool offers is timed next to the H.264 target.

## Layout

- `workload/` holds the shared `Adapter` contract, the section specs and the scene definitions the browser projects and Lumen both read.
- `lumen/`, `remotion/`, `hyperframes/` and `fframes/` are ordinary projects for each tool. Each has an `src/adapter.ts` with `prepare`, `render`, `still` and `describe`.
- `src/` is the harness. It only talks to the renderer adapters and loads only the selected tools' adapters.
- `docker/` builds and runs the benchmark on an NVIDIA GPU in a container (see [Running it in a container](#running-it-in-a-container)).
- `results/` keeps published results, each merged from the sessions of one machine.

## Sections

Each section is its own composition and its own timed render. Sections run 30 s (900 frames), except `motion` at 36 s (three seamless 12 s cycles) and `startup` at 1 s. They are long enough that rendering, not process start, dominates the fast tools' times. Their timelines extend over the whole length, rather than being slowed down, so the work per frame stays the same.

- `motion`: flat shapes and text moving on eased paths.
- `video`: decoded video clips: four background runs with three crossfades and titles, and a rounded picture-in-picture panel with six cuts at full and half speed.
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
pnpm bench tune --lane video --lane frames --workers 4,8,16
pnpm bench run --tier default --tier tuned --lane video --lane frames --runs 6 --runs remotion=3 --runs hyperframes=3
pnpm bench quality                       # SSIM and PSNR of the latest session
pnpm bench merge --session <a> --session <b> --out bench/results/<name>
```

- `--tool`, `--section`, `--tier` and `--lane` are repeatable and limit any command. `run` and `tune` default to `--lane video`, and `run` to `--tier default`. `--lane nvenc` and `--lane vulkan` time hardware H.264 encoders (see [Lanes](#lanes)); a tool without that encoder sits the lane out.
- `run --runs <n>` sets every selected tool's repetitions (default 3) and `--runs <tool>=<n>` sets one tool's; later values win. Close tools need more repetitions than tools far apart. The session runs as many rounds as the largest count, and a tool's _k_-th repetition goes in round `floor(k·rounds/n)`, so every tool runs in the first round and the rest are spread evenly.
- `run --tier tuned` refuses unless `pnpm bench tune` ran for the same sources, core count, prepared renderers, tools, sections and lanes. A tuned-only run still renders Lumen once at its default, which stands in for its tuned tier.
- `tune --workers 1,2,4` replaces the default sweep and `tune --runs <n>` takes the median of `n` renders per count.
- `quality --every <n>` samples every `n`th frame (default 5) and `--session <name>` picks a session under `runs/` (default: the latest).
- `merge` combines sessions under `runs/` into `results.json`, `report.md` and `results.full.json` in `--out` (see [Published results](#published-results)). It refuses sessions from different machines, unfinished ones, and a cell that ran in two of them. Use it when tools or lanes run as separate sessions, as for the published results.
- `BENCH_OUTPUT=/absolute/dir` moves all output (default `bench/output/`). `BENCH_FFMPEG` and `BENCH_FFPROBE` select the FFmpeg used by HyperFrames, the quality pass and verification. Remotion keeps its bundled encoder; Lumen keeps its linked libraries.

The source fingerprint covers `bench/`, the fonts and the lockfile. Preparation, `tuned.json` and every run must match it, and each tool's `describe` (versions, browser, encoder, the Lumen binary's SHA-256 and linked libraries) must match what it was prepared with. Otherwise `run`, `tune` and `stills` refuse; prepare (and tune) again.

## Tiers

- **default**: each CLI with only the flags that fix the output target (H.264 via libx264, CRF 18, preset medium, yuv420p, no audio, 30 fps, SDR). Worker count, image format, JPEG quality, hardware acceleration and GL are each tool's own defaults.
- **tuned**: default plus the tool's own performance options: the fastest worker count `pnpm bench tune` found, plus GPU GL for the browsers. Lumen has no worker or GL option (`lumen render --help`), so its tuned tier equals its default. It is not rendered twice; the report shows it as `= default`.

`pnpm bench tune` sweeps 1, 2, 4, 8 and 16 workers (capped at the core count) per section, tunable tool and lane, one tuned-tier render each from an empty workspace cache, in an order that rotates with each repetition, and keeps the fastest in `$BENCH_OUTPUT/tuned.json`. Tuning one tool keeps the other tools' counts as long as their sources, core count and renderers still match. Sweeps run under whatever load the machine has; a noisy sweep can pick a poor count, so rerun it on a quiet machine.

### Flags per tool

`<section>` is the prepared composition. Inputs (fonts, media root, bundle and project paths) are omitted.

| Tool        | default / video                                                                                                | default / frames                                                                            | tuned adds                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Lumen       | `render -o out.mp4 --encoder libx264 --crf 18 --preset medium`                                                 | `render -o dir/%d.png`                                                                      | nothing                                        |
| Remotion    | `render … out.mp4 --codec=h264 --crf=18 --x264-preset=medium --pixel-format=yuv420p --muted`                   | `render … dir --sequence --image-format=png`                                                | `--concurrency=<n> --gl=<backend>` (see below) |
| HyperFrames | `render <section> --output out.mp4 --fps 30 --format mp4 --quality high --crf 18 --sdr --page-motion-blur off` | `render <section> --output dir --fps 30 --format png-sequence --sdr --page-motion-blur off` | `--workers <n> --browser-gpu`                  |

Remotion's default is 8 workers on this 16-core machine and HyperFrames' is `auto`. HyperFrames 0.10 sets the encoder preset only through `--quality`: `high` is libx264 `fast` (it has no `medium`) and NVENC `p4`, the closest to the other tools; `--crf` replaces its rate factor.

The hardware lanes replace only the encoder flags; tiers add the same flags as above. Remotion takes no constant quality with hardware encoding, so every tool gets the same 8 Mbps target.

| Tool        | nvenc                                                                                             | vulkan                               |
| ----------- | ------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Lumen       | `--encoder h264_nvenc --bitrate 8M --preset p4`                                                   | `--encoder h264_vulkan --bitrate 8M` |
| Remotion    | `--codec=h264 --hardware-acceleration=required --video-bitrate=8M --pixel-format=yuv420p --muted` | none                                 |
| HyperFrames | `--format mp4 --quality high --video-bitrate 8M --gpu`                                            | none                                 |
| fframes     | `video out.mp4 h264_nvenc b=8M,preset=p4`, from a build with `BENCH_FFRAMES_NVENC=1`              | none                                 |

Lumen's NVENC needs NVENC API 13.1 (NVIDIA driver 610 or newer); `h264_vulkan` needs a Vulkan driver with `VK_KHR_video_encode_h264`.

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

The fframes executable accepts `<section> video out.mp4 libx264 crf=18,preset=medium` (an
FFmpeg encoder and its options) or `<section> frames dir`. The tuned tier appends the selected
worker count. `BENCH_FFRAMES_NVENC=1 pnpm bench prepare --tool fframes` builds its FFmpeg with
`h264_nvenc` for the nvenc lane; that needs NVIDIA's codec headers. On an L40 with driver 570 the
NVENC build was slower than x264 and crashed (exit 139); on a 4090 with driver 620 it was faster
but segfaulted on `effects` at 2 workers.

The default uses Skia's Vulkan pipeline configuration. The tuned tier sets the native thread
pool size, which controls video pipeline workers, preview conversion threads and the PNG
writers. fframes 1.4.4 has no PNG-sequence output, so the frames lane draws through
`Previewer::render_each` on one Skia Vulkan context, which converts frames on
`clamp(workers/4, 1, 4)` threads. fframes decodes video and
encodes H.264 on the CPU. It uses Skia Vulkan to draw and the same Vulkan device through
wgpu for the 3D scene when available. It prints the 3D path in each render log.

| Section | fframes implementation and known differences                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Motion  | Shared vector layers, transforms, easing and text built with native SVG.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Video   | Shared Veo clips played through fframes `Clip`s, one per run, at full or half speed. Each clip opens just under one source frame early, so it shows the latest 24 fps source frame, as Lumen does. Centre crops, a rounded slide-in panel decoded at panel width (`Clip::image_at_width`), linear crossfades, title fades and flat overlays.                                                                                                                                                                                  |
| Effects | SVG gradients, Gaussian blur, drop shadows, circular clip, multiply and screen blends, and the type as an SVG alpha mask over a sliding repeating-gradient strip.                                                                                                                                                                                                                                                                                                                                                             |
| Type    | Shared text and fonts, laid out once per render with usvgr's own shaping (kerning, variable weights), Lumen's greedy line breaking and half-leading baselines from the fonts' typo metrics. Headline glyphs rotate around the middle of their advance, as in Lumen. usvgr's text cache is keyed on the absolute transform, so the scrolling columns are reshaped every frame.                                                                                                                                                 |
| Scale   | All 2,000 shapes, with shared motion and palette expressions. The fframes scene uses separate SVG shapes.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 3D      | SheenChair GLB, shared camera tracks and animated primitive geometry, directional shadows, extruded Geist type and linear tone mapping. Preparation bakes the base-colour and metal-rough UV transforms into `TEXCOORD_0`; normal maps keep their own tiling as a texture repeat and offset. The importer reads one UV set for every map, so the AO maps are sampled at the wrong coordinates, and it has no sheen. 3D text is not kerned, and shadow softness is approximate because fframes fits the shadow to its casters. |
| Startup | Shared one-second background and title.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### GPU GL on NVIDIA

On NVIDIA (L40, driver 570, Chrome 158 in a container), Remotion reaches the GPU only with `--gl=angle-egl`; `angle`, `egl` and `vulkan` fail and `swangle` is software. The tuned tier uses `angle-egl` whenever the NVIDIA driver is loaded (`/proc/driver/nvidia/version`), `angle` elsewhere, and `BENCH_REMOTION_GL` overrides both. Without it, Remotion's `3d` section runs in SwiftShader (126 s against 14 s on the GPU). HyperFrames' `--browser-gpu` reaches the GPU through BeginFrame capture on its own. ANGLE's Vulkan backend fails in a container because NVIDIA's ICD has no `VK_EXT_headless_surface`.

### GPU GL on the development machine

This is an AMD Radeon 780M (RADV) on Linux; check yours.

- **Remotion** with no `--gl` runs Chrome's default: WebGL reports SwiftShader, so software. `--gl=angle` and `--gl=vulkan` report ANGLE on the Radeon over Vulkan/RADV; `--gl=swangle` is SwiftShader again, and `--gl=egl` and `--gl=angle-egl` give no WebGL at all in Remotion's headless shell. The tuned tier uses `angle` here; each run's command in `results.json` records the flag. Remotion prints no adapter in its logs; this was checked by launching the same Chrome with Remotion's flags and reading the WebGL renderer string.
- **HyperFrames** probes the GPU by default (`--browser-gpu` is `auto`) and already picked the Radeon through ANGLE on EGL (`radeonsi`). `--browser-gpu` forces that; the log line `browserGpuMode probe → hardware` and `Browser launched (… gl=--use-gl=angle --use-angle=gl-egl …)` are copied into the report. So its tuned tier differs from default in worker count only on this machine.
- **Lumen** renders natively on the GPU and prints no adapter line.
- A GL flag certainly matters for WebGL content (the `3d` section). Whether Chrome's DOM and CSS rasterization moves to the GPU with it was not checked, so do not assume it speeds up the other sections.

## Lanes

- **video**: the H.264 MP4 above, verified with FFprobe: H.264, yuv420p, 1920×1080, the exact frame count, 30 fps and the section's duration.
- **nvenc**: the same MP4 from NVIDIA's hardware encoder (`h264_nvenc`) at 8 Mbps, preset p4 where the tool takes one. Lumen, Remotion, HyperFrames and an NVENC build of fframes.
- **vulkan**: the same MP4 from Vulkan Video (`h264_vulkan`) at 8 Mbps. Only Lumen has this encoder.
- **frames**: no video encoding, to compare raw render speed. Each tool writes one PNG per frame into a directory, the least-encoded image output it has. Verification counts the PNGs and reads every header for the 1920×1080 size.

What remains in the frames lane, and differs per tool:

- **PNG compression** (zlib) of every frame, done by each tool's own library on its own thread layout.
- **Lumen** writes RGBA `dir/0000.png…` from its GPU readback.
- **Remotion** captures PNG screenshots through Chrome (`--sequence --image-format=png`) and writes them as RGB.
- **HyperFrames** captures with an alpha channel (the PNG colour type, RGB or RGBA, is recorded per run in `results.json`). Its video lane streams frames to FFmpeg using Chrome's `beginframe` capture, but `png-sequence` switches to screenshot capture with an alpha channel, so this lane also times a different capture mode, not just a missing encoder.
- HyperFrames' PNGs keep transparency, so a section must paint its background on a stage element, not on `html` or `body`, or its frames come out transparent and score near zero against the other tools.
- **fframes** writes RGBA PNGs from its preview rasterizer. One Skia context draws the frames, and a worker-sized thread pool writes them in parallel with the image crate's default `Fast` compression (fdeflate, adaptive filter). This is lighter than zlib's default, so compare file sizes.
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
- GPU busy is the whole machine's `gpu_busy_percent` (amdgpu), or the first NVIDIA GPU's `utilization.gpu` polled by `nvidia-smi` every 100 ms, mean and max over the samples. It is not attributed to the process, so other work on the machine shows up in it. It is not available without either.

## Quality

`pnpm bench quality` is untimed and runs on the first verified video-lane MP4 and the first verified frames of each cell a session kept; encoding is deterministic per cell, so later repetitions are not compared:

- **encode**: each tool's video-lane MP4 against its own lossless frames of the same tier, so SSIM and PSNR show what the encoder and pixel-format conversion cost.
- **vs Lumen**: each tool's lossless frames against Lumen's, so SSIM and PSNR show cross-tool parity.

This FFmpeg has no libvmaf, so the metrics are SSIM and PSNR, both computed in RGB over R, G and B. Every `--every`th frame is compared (default 5). The MP4 is decoded with its own colour tags, so an untagged or mismatched BT.601/709 file shows as lower PSNR. `stills` uses the same SSIM on single frames.

## Reports

`runs/<timestamp>-<id>/` holds the MP4s, frames, logs, controlled cache directories, `results.json`, `quality.json` (after `quality`) and `report.md`. `results.json` records every run: section, tool, tier, lane, cache phase, workers, metrics, tool-reported phases, exact command and verification. `report.md` (also printed after `run` and `quality`) has one table per section with a row per lane, tier and tool: cold seconds, warm median seconds, fps, CPU seconds, peak RSS in MB (10^6 bytes), and quality where it ran. Machine, GPU inventory, versions, Lumen binary SHA and renderer environment are in `results.json`. Sessions stay out of git; `results/` keeps only merged results that were published.

Frame directories are kept only for the first verified run of each cell to save disk; later ones are deleted after verification.

## Methodology

- Runs are sequential, in rounds. Within a round, the order is section, then lane, then tier. The tools of each cell run back to back, with the tool order rotated by the round, and a tool not scheduled in a round is skipped.
- **Cold workspace**: a fresh process with empty harness-owned `TMPDIR` and `XDG_CACHE_HOME` for that section, tool, tier and lane. **Warm workspace**: a fresh process reusing them from that cell's previous verified run. `--cache mixed` runs one cold repetition then warm ones; `--cache fresh` makes every repetition cold. `report.md` shows each cell's samples as `total (cold c + warm w)`.
- Prepared bundles and downloaded browsers stay available in both phases. Nothing is claimed about cold OS or GPU caches, persistent shader caches or in-process warmth. Every renderer process and GPU context is new.
- Failed or invalid output stops the run and keeps a partial report.

## Limitations

- **Encoders differ.** Matching flags do not make equal encoders: Remotion uses its bundled FFmpeg, HyperFrames the system FFmpeg and Lumen and fframes their linked libraries, with different versions, threading, colour conversion and pipeline overlap. The video lane measures each tool end to end, not the encoder alone.
- **The frames lane still encodes.** PNG compression remains in every tool's time, and HyperFrames' frames lane uses a different capture path (see above).
- **Tuned is not always faster.** The browser tuned tiers request GPU GL, and `tune` sweeps workers only. GL helps WebGL (3D) but slows Remotion's PNG frames lane in the DOM sections, where its default tier can beat its tuned one; read both tiers.
- **GPU against CPU.** Lumen rasterizes on the GPU. The browsers' DOM rasterization may stay on the CPU even with a GL flag, and the default Remotion runs software GL. Worker counts and CPU time are not normalized, so a faster wall time may use far more CPU and memory: read the CPU and RSS columns with it.
- **DOM against canvas.** Remotion and HyperFrames draw sections as DOM and CSS (some WebGL or canvas), while Lumen draws a scene graph natively.
- **Different pixels.** Text rasterization and antialiasing differ between native and browser; the parity SSIM shows by how much. Lumen blends opacity in linear light, while the browsers and fframes blend in sRGB, so crossfades and translucent overlays come out darker outside Lumen. Structural verification does not prove visual equality: look at representative frames.
- **Noise.** A byte-identical binary drifted 3–12% between sessions an hour apart on this laptop, so differences under about 15% need five or more warm samples on a quiet machine. Treat a single sweep or run as indicative.
- **Sampling.** Peak RSS is a 50 ms sample, and the GPU counter is system-wide.
- The numbers are for the machine they ran on.

## Running it in a container

`docker/` reproduces the published plan on Linux with an NVIDIA GPU and the NVIDIA Container Toolkit. Build from the repository root; fframes compiles Skia and FFmpeg, so the first build takes a while:

```sh
docker build -f bench/docker/Dockerfile --build-arg BENCH_SOURCE_REVISION=$(git rev-parse HEAD) -t lumen-bench .
docker run --rm --gpus all --cpuset-cpus 0-19 --memory 40g -e BENCH_WORKERS=8,14,20 \
  -v "$PWD/bench/output/runs:/root/lumen-demos/bench/output/runs" \
  -v "$PWD/bench/results:/root/lumen-demos/bench/results" \
  lumen-bench
```

- `docker/run.sh` prepares again (quick: it re-checks the image's builds against the driver libraries the container mounts), tunes Remotion and HyperFrames on NVENC and fframes on x264, then times three sessions: Remotion and HyperFrames on NVENC, fframes on x264 and Lumen on Vulkan Video. It merges them into `bench/results/<date>-<gpu>`. Pass stage names (`prepare`, `tune`, `run`) to run fewer; `run` needs `tune` in the same container, because `tuned.json` is not on a mount.
- `--cpuset-cpus` sets the cores the tools see. `--cpus` only sets a quota, so the core count and the worker sweep would stay at the host's. The published run had 20 cores and 40 GiB.
- `BENCH_WORKERS` replaces tune's default sweep of 1, 2, 4, 8 and 16 workers.
- The catalog in `pnpm-workspace.yaml` pins the Lumen version; change it there and rebuild to time another release.
- On the published L40 with 20 cores, tuning took about 22 minutes and the three sessions 54.
- Files written to the mounts belong to root.

## Published results

Each folder under `results/` is one machine's sessions merged with `pnpm bench merge`, and its `README.md` says how it was run and what to keep in mind when quoting it.

- `report.md` has the tables.
- `results.json` keeps every run on one line: section, tool, tier, lane, cache phase, workers, wall, CPU and user/system seconds, fps, peak RSS, GPU busy, the tool's own phase timings, its command (paths relative to the checkout) and a summary of the FFprobe check of its output. The machine, renderer versions and binary hashes, the method, the sections and each session's settings and tuning sweep are stated once at the top.
- `results.full.json` is the merge before trimming: absolute paths, full FFprobe output, linked libraries, `lspci` and `vulkaninfo`. Git ignores it; the same records stay in each session's `runs/<session>/results.json`.

- [`2026-12-14-l40`](results/2026-12-14-l40/README.md): Lumen 0.8.2, Remotion 4.0.550, HyperFrames 0.10.44 and fframes 1.4.4 on one NVIDIA L40, each on its fastest H.264 encoder.

## Official API references

- Remotion: [CLI render](https://www.remotion.dev/docs/cli/render), [`--gl`](https://www.remotion.dev/docs/gl-options), [CLI still](https://www.remotion.dev/docs/cli/still).
- HyperFrames: [CLI render and snapshot](https://github.com/heygen-com/hyperframes/blob/main/docs/packages/cli.mdx), [compositions](https://github.com/heygen-com/hyperframes/blob/main/docs/concepts/compositions.mdx). Preset and flag mappings were checked in the pinned installed package; live docs can differ.
- Lumen: `lumen render --help`.
- fframes: [fframes 1.4.4 API](https://docs.rs/fframes/1.4.4/fframes/).
