<div align="center">

<h1>Lumen Demos</h1>

<p><b>Films written as code with Lumen.</b><br/>Each composition is a small TypeScript package that builds one composition and renders it natively on a GPU.</p>

<p>
<a href="#quickstart">Quickstart</a> ·
<a href="#compositions">Compositions</a> ·
<a href="bench/README.md">Benchmark</a> ·
<a href="https://github.com/lumiscia/lumen-oss">Lumen</a>
</p>

</div>

---

These are the films and demos made with [Lumen](https://github.com/lumiscia/lumen-oss). Each one builds its graph as nested node values with `@lumiscia/lumen-shared`'s `nodes`, and renders with the bundled fonts.

## Compositions

<table>
<tr>
<td width="33%" valign="top">
<img src=".github/readme/launch.gif" alt="Excerpt from the launch film: cut-paper shots of dashed rings, a sunset, a paper flower, a stacking toy, contour maps and a marble run lighting up lamps." /><br/>
<b><a href="launch/">Launch</a></b><br/>
A launch film: cut-paper shots on a switch, each a nested composition under <code>src/shots/</code>.
</td>
<td width="33%" valign="top">
<img src=".github/readme/overview.gif" alt="Excerpt from “A video is a file”: its picture turned side-on into a stack of named nodes, then “On a GPU.”, “In a browser.” and “On a server.” over a wall of 100,000 tiles, and pieces hung in depth lining up into the word “Lumen”." /><br/>
<b><a href="overview/">Overview</a></b><br/>
“A video is a file”: what Lumen is, in a 60 fps film cut to music, with its closing shots in 3D. Its track isn't committed; put it at <code>overview/output/track.wav</code> to render with sound.
</td>
<td width="33%" valign="top">
<img src=".github/readme/explainers.gif" alt="Excerpt from the explainer reel: “A word becomes a wave”, “Round we go”, a node graph making a square move, and texture comparisons." /><br/>
<b><a href="explainers/">Explainers</a></b><br/>
Five short films from before the launch, cut into one reel, each a nested composition under <code>src/&lt;film&gt;/</code>.
</td>
</tr>
</table>

## Quickstart

```sh
pnpm install
pnpm --filter ./launch render output/render.mp4
```

Every composition package has one script, `render`: it pipes the composition JSON that `lumen-demo` prints into [`lumen render`](https://github.com/lumiscia/lumen-oss/tree/main/crates/cli#readme) with the bundled fonts, and everything after it is a `lumen render` flag. The `lumen` CLI comes from `@lumiscia/lumen-cli`, with FFmpeg linked in, and needs a GPU with Vulkan on Linux or Metal on macOS.

From a composition's directory, or with `pnpm --filter ./<dir>`:

```sh
pnpm render output/render.mp4                       # the whole film
pnpm render output/frame-176.png --frame 176        # one frame
pnpm render output/render.mp4 --quality high        # any other lumen render flag
pnpm exec lumen-demo | pnpm exec lumen check - --font-dir ../fonts
```

## What's in this repository

| Directory         | Role                                                                            |
| ----------------- | ------------------------------------------------------------------------------- |
| `overview/`       | “A video is a file”, what Lumen is, cut to music                                |
| `launch/`         | The launch film, in cut paper                                                   |
| `explainers/`     | The explainer reel                                                              |
| `type-3d/`        | “Type in depth”, a 3D type edit                                                 |
| `year-in-review/` | A year-in-review recap card built from one row of data                          |
| `overview-loop/`  | Landing loop: a node pipeline that makes frames                                 |
| `chat-story/`     | Landing loop: a chat about making a tiny video                                  |
| `bar-chart/`      | Landing loop: bars re-ranking on every beat                                     |
| `graph-sim/`      | Landing loop: Fourier circles drawing a flower                                  |
| `diorama/`        | Landing loop: a pixel-art floating island                                       |
| `reframe/`        | One generated clip reframed into reels, feed and YouTube cuts                   |
| `captions/`       | A talking-head clip with word-by-word captions and punch-ins                    |
| `emu-war/`        | A stick-figure history short over still footage, with word captions             |
| `order-update/`   | A hand-drawn delivery update, rendered from one order record                    |
| `savings/`        | A hand-drawn explainer: $5 a day grows over ten years                           |
| `record-heat/`    | A news chart of NASA's global temperature record                                |
| `recap/`          | A running app's year-end recap, from one row of data                            |
| `product-ad/`     | Three ad variants from one template and one product clip                        |
| `listing/`        | A just-listed real estate video over four room shots                            |
| `turntable/`      | A product turntable: a glTF chair, its name and price, from one row             |
| `tooling/`        | `@lumen-demos/tooling`: the `Demo` type and `lumen-demo`, which prints its JSON |
| `fonts/`          | Bundled typefaces, passed to `lumen` with `--font-dir`                          |
| `bench/`          | The same workload timed in Lumen, Remotion and HyperFrames                      |

Every other top-level directory with a `package.json` is a composition. Its `src/index.ts` default-exports a `Demo`, and its helpers live in its own `src/`.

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
just ready          # all of the above
```

## License

The code is licensed under [Apache-2.0](LICENSE). The fonts in `fonts/` are under the SIL Open Font License 1.1; each ships with its licence beside it.
