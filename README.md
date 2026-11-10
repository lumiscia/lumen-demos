# Lumen Demos

Lumen compositions written in TypeScript, each a small package that exports its JSON and renders natively, plus a WASM gallery that previews them in the browser.

```sh
pnpm install
pnpm dev                          # gallery at http://127.0.0.1:5176
pnpm --filter ./prelaunch render  # or: cd prelaunch && pnpm render
```

## Layout

- `tooling/` is `@lumen-demos/tooling`: the `Demo` type every composition exports and the `lumen-demo` CLI that exports and renders it.
- `fonts/` holds the bundled typefaces, read from disk for native renders and served to the WASM preview.
- `wasm/` is the gallery: a Vite app that previews every composition with Lumen's WASM bindings.
- `bench/` is the renderer benchmark.
- Every other top-level directory with a `package.json` is a composition. Its `src/index.ts` default-exports a `Demo`, and its helpers live in its own `src/`:
  - `prelaunch/` cuts five short films together, each a nested composition under `src/<film>/`.
  - `launch-film/` is the 0.5.0 launch film: one flat graph of cut-paper shots on a switch, each shot under `src/shots/`.
  - `a-video-is-a-file/` is a 60 fps film cut to music. Its track isn't in the repository; put it at `a-video-is-a-file/output/track.wav` to render with sound.

## Composition commands

Run these from a composition's directory, or with `pnpm --filter ./<dir> <script>`:

```sh
pnpm export                         # output/composition.json
pnpm render                         # output/render.mp4
pnpm render --frame 176             # output/frame-176.png
pnpm exec lumen-demo check          # validate with lumen-local --check
pnpm exec lumen-demo info           # size, frame rate and length
```

Native rendering uses `lumen-local` from a sibling `../lumen-oss` release build; set `LUMEN_SOURCE` for another checkout or `LUMEN_LOCAL_BIN` for a binary. It needs a supported GPU and FFmpeg's shared libraries, found through `LUMEN_FFMPEG_LIB_DIR` or `~/.local/ffmpeg/lib`. `render` defaults to the `high` quality preset; pass `--quality`, `--codec` or `--encoder` to change it.

To render through the Node SDK instead, run `pnpm exec lumen-demo serve` (a `lumen-server` with the package's fonts, `LUMEN_SERVER_BIN` to override) and, in another terminal, `pnpm render --server http://127.0.0.1:8080`. Set `LUMISCIA_API_KEY` if the server needs a token.

## Gallery and captures

The gallery in `wasm/` renders each composition with Lumen's WASM bindings, beside its `output/render.mp4` when one exists, on a shared scrubber. A composition joins the gallery as a dependency of `wasm/package.json` and an entry in `wasm/src/library.ts`.

```sh
pnpm --filter @lumen-demos/wasm exec playwright install chromium
pnpm capture prelaunch --frame 176  # prelaunch/output/wasm-176.png
```

Capture reuses a running gallery or starts and stops its own. Compare native PNGs and WASM captures for pixel checks; encoded video differs in color and compression.

## Benchmark

`bench/` times the same 60-second workload in Lumen, Remotion and HyperFrames, with a project per tool under `bench/lumen`, `bench/remotion` and `bench/hyperframes`:

```sh
pnpm bench prepare
pnpm bench stills       # check the three renders line up
pnpm bench run --runs 3
```

See [benchmark usage and methodology](bench/README.md).

## Source checks

`pnpm check` type-checks every package, and `pnpm lint` and `pnpm format:check` check the source. `just ready` runs them and builds the gallery.
