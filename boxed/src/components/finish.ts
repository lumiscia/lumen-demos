import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { arcadeStart, boxStart, outroStart, reelEnd, shotBeats } from "../timing.js";
import { beat } from "./motion.js";
import { stack, zoom, type Raster } from "./layers.js";

const scanlines = n.render_2d({
  drawing: n.instance_2d({
    count: 240,
    position: e.vec2(0, e.instance.mul(6)),
    drawing: n.fill_2d({ geometry: n.shape_2d({ width: 1920, height: 3 }), paint: "#00062c16" }),
  }),
});
const vignette = n.background({
  paint: {
    type: "radial",
    center: [0.5, 0.5],
    radius: 0.707,
    stops: [
      [0, "#05001900"],
      [0.5, "#0500190d"],
      [1, "#05001933"],
    ],
  },
});

// Step down to a coarser grid on the cut and recover over the next three frames.
export function finish(source: Raster) {
  const nearest = e.round(beat.div(shotBeats)).mul(shotBeats).clamp(arcadeStart, reelEnd);
  const distance = e.min(
    e.abs(beat.sub(nearest)),
    e.min(e.abs(beat.sub(boxStart)), e.abs(beat.sub(outroStart + 8))),
  );
  const kick = e.smoothstep(0, 0.32, distance).oneMinus();
  const inside = beat.gte(arcadeStart).and(beat.lt(reelEnd));
  const bloom = n.glow({ source, radius: 23, threshold: 0.8, intensity: 0.29 });
  const lens = n.lens_distortion({
    source: bloom,
    k1: 0.034,
    chromatic_aberration: kick.mul(0.012).add(0.002),
    fit: "fill",
  });
  const pitch = e.round(kick.mul(5).add(4));
  const small = zoom(lens, e.num(1).div(pitch), { sampling: "nearest" });
  const pixels = zoom(small, pitch, { sampling: "nearest" });
  const soft = n.merge({ base: lens, overlay: pixels, opacity: kick.mul(0.66).add(0.17) });
  const dither = n.ordered_dither({
    source: soft,
    pitch: 4,
    levels: 7,
    matrix: "bayer4",
    mode: "source",
  });
  const print = n.merge({
    base: soft,
    overlay: dither,
    opacity: kick.mul(0.41).add(e.when(inside, 0.43, 0.32)),
  });
  const bright = n.color_correct({
    source: print,
    gain: [1.12, 1.12, 1.12],
    offset: [0.008, 0.004, 0.018],
  });
  return stack(bright, scanlines, vignette);
}
