<div align="center">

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

These are the films and demos made with [Lumen](https://github.com/lumiscia/lumen-oss). Each one builds its graph as nested node values with `@lumiscia/lumen-shared`'s `nodes`, and the native render and the WASM preview read the same composition data and bundled fonts.

## Compositions

<table>
<tr>
<td width="33%" valign="top">
<img src=".github/readme/launch-0.5.gif" alt="Excerpt from the Lumen 0.5.0 launch film: cut-paper shots of dashed rings, a sunset, a paper flower, a stacking toy, contour maps and a marble run lighting up lamps." /><br/>
<b><a href="launch-0.5/">Launch 0.5</a></b><br/>
The 0.5.0 launch film: cut-paper shots on a switch, each a nested composition under <code>src/shots/</code>.
</td>
<td width="33%" valign="top">
<img src=".github/readme/overview-0.6.gif" alt="Excerpt from “A video is a file”: its picture turned side-on into a stack of named nodes, then “On a GPU.”, “In a browser.” and “On a server.” over a wall of 100,000 tiles, and pieces hung in depth lining up into the word “Lumen”." /><br/>
<b><a href="overview-0.6/">Overview 0.6</a></b><br/>
“A video is a file”: what Lumen is, in a 60 fps film cut to music, with its closing shots in 3D. Its track isn't committed; put it at <code>overview-0.6/output/track.wav</code> to render with sound.
</td>
<td width="33%" valign="top">
<img src=".github/readme/explainers-0.3.gif" alt="Excerpt from the explainer reel: “A word becomes a wave”, “Round we go”, a node graph making a square move, and texture comparisons." /><br/>
<b><a href="explainers-0.3/">Explainers 0.3</a></b><br/>
Five short films from before the launch, made on Lumen 0.3 and cut into one reel, each a nested composition under <code>src/&lt;film&gt;/</code>.
</td>
</tr>
</table>

## Quickstart

```sh
pnpm install
pnpm dev                            # gallery at http://127.0.0.1:5176
pnpm --filter ./launch-0.5 render  # or: cd launch-0.5 && pnpm render
```

Native rendering uses the `lumen` CLI that `@lumiscia/lumen-cli` installs, with FFmpeg linked in; set `LUMEN_BIN` for another binary. It needs a GPU with Vulkan on Linux or Metal on macOS.

Run these from a composition's directory, or with `pnpm --filter ./<dir> <script>`:

```sh
pnpm export                         # output/composition.json
pnpm render                         # output/render.mp4
pnpm render --frame 176             # output/frame-176.png
pnpm exec lumen-demo check          # validate with lumen check
pnpm exec lumen-demo info           # size, frame rate and length
```

`render` defaults to the `high` quality preset; pass `--quality`, `--codec` or `--encoder` to change it.

<details>
<summary>Rendering through the Node SDK</summary>

Run `pnpm exec lumen-demo serve` (a `lumen-server` with the package's fonts, from a sibling `../lumen-oss` release build, `LUMEN_SOURCE` or `LUMEN_SERVER_BIN` to override) and, in another terminal, `pnpm render --server http://127.0.0.1:8080`. Set `LUMISCIA_API_KEY` if the server needs a token.

</details>

## What's in this repository

| Directory         | Role                                                                      |
| ----------------- | ------------------------------------------------------------------------- |
| `depth-0.6/`      | “Depth”, the 0.6 film in 3D                                               |
| `launch-0.5/`     | The 0.5.0 launch film                                                     |
| `overview-0.6/`   | “A video is a file”, with its 0.6 shots in 3D                             |
| `overview-0.5/`   | “A video is a file”, as cut on 0.5                                        |
| `explainers-0.3/` | The explainer reel                                                        |
| `tooling/`        | `@lumen-demos/tooling`: the `Demo` type and the `lumen-demo` CLI          |
| `fonts/`          | Bundled typefaces, read from disk natively and served to the WASM gallery |
| `wasm/`           | The gallery: a Vite app that previews every composition through WASM      |
| `bench/`          | The same workload timed in Lumen, Remotion and HyperFrames                |

Every other top-level directory with a `package.json` is a composition. Its `src/index.ts` default-exports a `Demo`, and its helpers live in its own `src/`.

## Gallery and captures

The gallery renders each composition with Lumen's WASM bindings, beside its `output/render.mp4` when one exists, on a shared scrubber. A composition joins it as a dependency of `wasm/package.json` and an entry in `wasm/src/library.ts`.

```sh
pnpm --filter @lumen-demos/wasm exec playwright install chromium
pnpm capture explainers-0.3 --frame 176  # explainers-0.3/output/wasm-176.png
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
