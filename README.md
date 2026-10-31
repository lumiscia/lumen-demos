# Lumen Demos

TypeScript compositions with local WASM previews and native GPU exports.

```sh
pnpm install
pnpm dev
```

The gallery runs at http://127.0.0.1:5176. Compositions live in `src/compositions/<demo>/`; the gallery discovers each directory's `index.ts`. All demos share bundled fonts and the same composition data between preview and export.

## Local rendering

Build `lumen-local` in the sibling `../lumen-oss` checkout with the platform features appropriate to your machine. Set `LUMEN_SOURCE` or `LUMEN_LOCAL_BIN` to use another checkout or binary. Native rendering requires a supported GPU and FFmpeg runtime libraries; set `LUMEN_FFMPEG_LIB_DIR` if they are outside the system library path. The renderer also checks `~/.local/ffmpeg/lib`.

```sh
pnpm list
pnpm render direction
pnpm render direction --frame 60
pnpm composition direction
```

MP4 files go to `public/renders/<demo>.mp4` and appear beside the WASM preview on reload. PNG frames and exported JSON go to `output/<demo>/`. Both output directories are ignored by Git.

To render using the Node SDK instead, start the local `lumen-server` from `lumen-oss`, ensure its font resolver has the bundled font families available, and run `pnpm render:sdk <demo>`. The default local server URL is `http://127.0.0.1:8080`; override it with `LUMISCIA_BASE_URL` and set `LUMISCIA_API_KEY` if your server requires a token. Environment options are documented in `.env.example`; export them in your shell before running commands.

## Visual captures

```sh
pnpm exec playwright install chromium
pnpm capture direction --frame 60
pnpm capture direction --frame 60 --page
```

Capture renders the real WASM composition, reuses the gallery if it is running, and otherwise starts and closes its own temporary Vite server. Add `--output <path>` to choose the PNG destination. A shared scrubber selects the same timeline frame for preview and video. Encoded video may differ in color and compression; pixel comparisons should use native PNGs and WASM frames.

## Source checks

`pnpm check`, `pnpm lint`, and `pnpm format:check` run focused source checks. `just ready` also builds the gallery. This repository intentionally has no test suite or external composition generators.
