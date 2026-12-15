import { defineComposition, expressions as e, nodes } from "@lumiscia/lumen-shared";
import { arcadeArt, sprite } from "../components/arcade-art.js";
import { hud } from "../components/hud.js";
import { beat } from "../components/motion.js";
import { sunset as landscape } from "../components/sunset.js";
import { fonts } from "../media.js";
import { arcadeStart, fps, framesPerBeat, reelStart } from "../timing.js";
import { crest, dolphin, jumpBeats, peak, scrollSpeed, swim } from "./dolphin.js";

// Eight pixels of overscan surround the 320 × 240 CRT.
const width = 336;
const height = 256;
const waterline = nodes.background({
  paint: {
    type: "linear",
    start: [0, 166 / height],
    end: [0, 179 / height],
    stops: [
      [0, "#ffffffff"],
      [1, "#ffffff38"],
    ],
  },
});

const { age, x } = swim(e.frame);

// The ring crosses the dolphin at the top of each jump, then bursts.
function ring(index: number) {
  const elapsed = beat.sub(index * jumpBeats + crest);
  const center = x.sub(elapsed.mul(scrollSpeed));
  const burst = elapsed.mul(2.52).clamp(0.01, 1.7);
  return nodes.switch({
    selected_layer: e.when(elapsed.lt(0), 0, 1),
    layers: [
      sprite("media/arcade/ring.png", center, peak, {
        scale_x: e.num(1).div(e.cos(beat.mul(6)).mul(0.36).add(1.12)),
      }),
      nodes.opacity({
        source: sprite("media/arcade/spark.png", center, peak, { scale_x: burst, scale_y: burst }),
        opacity: e.when(elapsed.gt(0).and(elapsed.lt(0.69)), 1, 0),
      }),
    ],
  });
}

const drop = e.instance;
const shrink = age.oneMinus().clamp(0, 1);
const splash = nodes.render_2d({
  drawing: nodes.instance_2d({
    count: 11,
    drawing: nodes.fill_2d({
      geometry: nodes.shape_2d({ position: [-2, -2], width: 4, height: 4 }),
      paint: "#b8ffff",
    }),
    position: e.vec2(
      x.add(e.cos(drop.mul(2.45)).mul(94).sub(65).mul(age)),
      age
        .mul(276)
        .sub(98)
        .sub(e.sin(drop.mul(3.3)).mul(82))
        .mul(age)
        .add(170),
    ),
    scale: e.vec2(shrink, shrink),
  }),
});

// The coin bounces each time the ring count goes up.
const count = e.floor(beat.add(crest).div(jumpBeats));
const bounce = e.when(count.gt(0), e.pow(0.00034, e.mod(beat.add(crest), jumpBeats)).mul(4), 0);

const sunset = nodes.multimerge({ layers: [landscape(), ring(0), ring(1), ring(2), splash] });

export const arcadeTimeline = { fps, duration_frames: (reelStart - arcadeStart) * framesPerBeat };
export const arcade = defineComposition({
  name: "arcade",
  assets: { ...arcadeArt, "Geist Mono": fonts["Geist Mono"] },
  timeline: arcadeTimeline,
  render_settings: { width, height },
  root: nodes.multimerge({
    layers: [
      nodes.merge({
        base: sunset,
        overlay: dolphin(e.frame),
        mask: waterline,
      }),
      hud(count, bounce),
    ],
  }),
});
