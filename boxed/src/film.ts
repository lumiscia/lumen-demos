import { composition, nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import { soundtrack } from "./track.js";
import { media, fonts } from "./media.js";
import {
  boxStart,
  durationFrames,
  fps,
  framesPerBeat,
  outroStart,
  reelStart,
  reelEnd,
  setupStart,
} from "./timing.js";
import { frameSize } from "./components/layers.js";
import { unbox } from "./shots/unbox.js";
import { computer } from "./shots/computer.js";
import { arcade } from "./shots/arcade.js";
import { specs, source, price } from "./shots/end.js";
import { comparison } from "./shots/comparison.js";
import { finish } from "./components/finish.js";
import { demos } from "./demos/index.js";

export function film() {
  const cuts = [
    [boxStart, unbox()],
    [setupStart, computer()],
    [reelStart, demos()],
    [reelEnd, comparison()],
    [outroStart, specs(outroStart)],
    [outroStart + 4, source(outroStart + 4)],
    [outroStart + 8, price(outroStart + 8)],
  ] as const;
  const picture = n.switch({
    selected_layer: e.keyframes(
      e.frame,
      "hold",
      cuts.map(([beat], i) => e.key(beat * framesPerBeat, i)),
    ),
    layers: cuts.map(([, layer]) => layer),
  });
  return composition({
    compositions: [arcade],
    assets: { ...media, ...fonts },
    blend_space: "srgb",
    timeline: { fps, duration_frames: durationFrames },
    render_settings: frameSize,
    audio: soundtrack(),
    root: finish(picture),
  });
}
