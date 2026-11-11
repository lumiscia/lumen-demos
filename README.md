<div align="center">

<img src=".github/readme/launch-film.gif" width="720" alt="Excerpt from the Lumen 0.5.0 launch film: cut-paper shots of dashed rings, a sunset, a paper flower, a stacking toy, contour maps and a marble run lighting up lamps." />

<sub>The Lumen 0.5.0 launch film. Every frame above is one JSON composition, written in TypeScript in <code>launch-film/</code> and rendered by Lumen.</sub>

<h1>Lumen Demos</h1>

<p><b>Films written as code with Lumen.</b><br/>Each composition is a small TypeScript package that exports one JSON file, renders natively on a GPU and previews in the browser.</p>

<p>
<a href="#quickstart">Quickstart</a> ·
<a href="#compositions">Compositions</a> ·
<a href="#gallery-and-captures">Gallery</a> ·
<a href="bench/README.md">Benchmark</a> ·
<a href="https://github.com/lumiscia/lumen-oss">Lumen</a>
</p>

</div>

---

These are the films and demos made with [Lumen](https://github.com/lumiscia/lumen-oss). Each one builds its graph with `@lumiscia/lumen-shared`, and the native render and the WASM preview read the same composition data and bundled fonts.

## Compositions

<table>
<tr>
<td width="33%" valign="top">
<img src=".github/readme/launch-film.gif" alt="Excerpt from the Lumen 0.5.0 launch film." /><br/>
<b><a href="launch-film/">Launch film</a></b><br/>
The 0.5.0 launch film: one flat graph of cut-paper shots on a switch, each shot under <code>src/shots/</code>.
</td>
<td width="33%" valign="top">
<img src=".github/readme/a-video-is-a-file.gif" alt="Excerpt from “A video is a file”: kinetic type over file names, then “Write it”, “Diff it”, “Generate it” and “Render it” over a node graph and generated shapes." /><br/>
<b><a href="a-video-is-a-file/">A video is a file</a></b><br/>
A 60 fps film cut to music. Its track isn't committed; put it at <code>a-video-is-a-file/output/track.wav</code> to render with sound.
</td>
<td width="33%" valign="top">
<img src=".github/readme/prelaunch.gif" alt="Excerpt from the prelaunch reel: “A word becomes a wave”, “Round we go”, a node graph making a square move, and texture comparisons." /><br/>
<b><a href="prelaunch/">Prelaunch</a></b><br/>
Five short films cut into one reel, each a nested composition under <code>src/&lt;film&gt;/</code>.
</td>
</tr>
</table>

## Quickstart

```sh
pnpm install
pnpm dev                            # gallery at http://127.0.0.1:5176
pnpm --filter ./launch-film render  # or: cd launch-film && pnpm render
```

Native rendering uses `lumen-local` from a sibling `../lumen-oss` release build; set `LUMEN_SOURCE` for another checkout or `LUMEN_LOCAL_BIN` for a binary. It needs a supported GPU and FFmpeg's shared libraries, found through `LUMEN_FFMPEG_LIB_DIR` or `~/.local/ffmpeg/lib`.

Run these from a composition's directory, or with `pnpm --filter ./<dir> <script>`:

```sh
pnpm export                         # output/composition.json
pnpm render                         # output/render.mp4
pnpm render --frame 176             # output/frame-176.png
pnpm exec lumen-demo check          # validate with lumen-local --check
pnpm exec lumen-demo info           # size, frame rate and length
```

`render` defaults to the `high` quality preset; pass `--quality`, `--codec` or `--encoder` to change it.

<details>
<summary>Rendering through the Node SDK</summary>

Run `pnpm exec lumen-demo serve` (a `lumen-server` with the package's fonts, `LUMEN_SERVER_BIN` to override) and, in another terminal, `pnpm render --server http://127.0.0.1:8080`. Set `LUMISCIA_API_KEY` if the server needs a token.

</details>

## What's in this repository

| Directory            | Role                                                                      |
| -------------------- | ------------------------------------------------------------------------- |
| `launch-film/`       | The 0.5.0 launch film                                                     |
| `a-video-is-a-file/` | A film cut to music                                                       |
| `prelaunch/`         | The prelaunch reel                                                        |
| `tooling/`           | `@lumen-demos/tooling`: the `Demo` type and the `lumen-demo` CLI          |
| `fonts/`             | Bundled typefaces, read from disk natively and served to the WASM gallery |
| `wasm/`              | The gallery: a Vite app that previews every composition through WASM      |
| `bench/`             | The same workload timed in Lumen, Remotion and HyperFrames                |

Every other top-level directory with a `package.json` is a composition. Its `src/index.ts` default-exports a `Demo`, and its helpers live in its own `src/`.

## Gallery and captures

The gallery renders each composition with Lumen's WASM bindings, beside its `output/render.mp4` when one exists, on a shared scrubber. A composition joins it as a dependency of `wasm/package.json` and an entry in `wasm/src/library.ts`.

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

## Development

```sh
pnpm check          # type-check every package
pnpm lint
pnpm format:check
just ready          # all of the above, then build the gallery
```
