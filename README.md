# Lumen Demos

TypeScript compositions with local WASM previews and native GPU exports.

```sh
pnpm install
pnpm dev
```

The gallery runs at http://127.0.0.1:5176. Each composition lives in its own root directory; the gallery discovers each directory's `index.ts`. All demos share bundled fonts and the same composition data between preview and export.

The prelaunch compositions are `kinetic`, `inside-graph`, `texture-bounds`, `shader-cache`, and `benchmark`. The `direction` composition is a separate motion study, and `a-video-is-a-file` is a 60 fps film cut to music.

## Local rendering

Build `lumen-local` in the sibling `../lumen-oss` checkout with the platform features appropriate to your machine. Set `LUMEN_SOURCE` or `LUMEN_LOCAL_BIN` to use another checkout or binary. Native rendering requires a supported GPU and FFmpeg runtime libraries; set `LUMEN_FFMPEG_LIB_DIR` if they are outside the system library path. The renderer also checks `~/.local/ffmpeg/lib`.

```sh
pnpm list
pnpm render kinetic
pnpm render inside-graph
pnpm render texture-bounds
pnpm render shader-cache
pnpm render benchmark
pnpm render kinetic --frame 176
pnpm composition kinetic
```

MP4 files go to `public/renders/<demo>.mp4` and appear beside the WASM preview on reload. PNG frames and exported JSON go to `output/<demo>/`. Both output directories are ignored by Git.

To render using the Node SDK, build the sibling `lumen-server` binary with `cli,vulkan` on Linux or `cli,metal` on macOS. Then run these in separate terminals:

```sh
pnpm render:server
pnpm render:sdk shader-cache
```

`pnpm render:server` stages the bundled fonts with the family names expected by the server. It uses the sibling release binary; override it with `LUMEN_SERVER_BIN`. The default server address is `127.0.0.1:8080`; use `pnpm render:server --bind 127.0.0.1:8081` and `LUMISCIA_BASE_URL=http://127.0.0.1:8081` for another port. Set `LUMISCIA_API_KEY` if your server requires a token. Environment options are documented in `.env.example`; export them in your shell before running commands.

## Visual captures

```sh
pnpm exec playwright install chromium
pnpm capture direction --frame 60
pnpm capture direction --frame 60 --page
```

Capture renders the real WASM composition, reuses the gallery if it is running, and otherwise starts and closes its own temporary Vite server. Add `--output <path>` to choose the PNG destination. A shared scrubber selects the same timeline frame for preview and video. Encoded video may differ in color and compression; pixel comparisons should use native PNGs and WASM frames.

## Three-tool benchmark

```sh
pnpm bench:prepare
pnpm bench --runs 3
```

`pnpm bench:lumen`, `pnpm bench:remotion`, and `pnpm bench:hyperframes` rerun each tool independently. Run the benchmark on an otherwise idle machine. Each renderer produces the same 60-second, 1080p30 workload; timing includes startup and encoding. Cold and warm describe the harness-owned workspace cache directories, with a new process on every run. See [benchmark usage and methodology](benchmarks/README.md) for the full protocol and encoder limitations.

## Source checks

`pnpm check`, `pnpm lint`, and `pnpm format:check` run focused source checks. `just ready` also builds the gallery. This repository intentionally has no test suite or external composition generators.
