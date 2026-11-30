import {
  defineComposition,
  ease,
  frame,
  key,
  keyframes,
  max,
  nodes as n,
  outCubic,
  progress,
  vec2,
  when,
} from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, disc, rect, stack } from "../components/layers.js";
import { FOREST, H, MINT, ORANGE, PAPER, PINK, W, YELLOW } from "../theme.js";

const FLOOR = 780;
const D = 240;
/** The frame of each landing and where it lands. */
const HITS = [
  [0, 180],
  [17, 640],
  [31, 1050],
  [42, 1380],
  [50, 1610],
] as const;
const APEX = [250, 520, 700, 790];
const STRETCH = [0.92, 1.1] as const;

/** The frame halfway between landing `i` and the next. */
const apexAt = (i: number) => (HITS[i]![0] + HITS[i + 1]![0]) / 2;

/** A ball with squash, stretch and true motion blur. */
export const bounce = defineComposition({
  name: "bounce",
  build: () => {
    const [land, ...heights] = HITS.flatMap(([f], i) => [
      key(f, FLOOR, ease.outQuad),
      ...(i < APEX.length ? [key(apexAt(i), APEX[i]!, ease.inQuad)] : []),
    ]);
    const y = keyframes(frame, ease.linear, land!, ...heights);
    const [stretch, ...squashes] = HITS.flatMap(([f], i) => [
      key(f - 2, STRETCH),
      key(f, [1.28, 0.72]),
      key(f + 3, STRETCH),
      ...(i < APEX.length ? [key(apexAt(i), [1, 1])] : []),
    ]);
    const x = progress(0, 54).mul(1540).add(180);
    const ball = n.shape({
      geometry_kind: "ellipse",
      position: vec2(x.sub(D / 2), y.sub(D)),
      width: D,
      height: D,
      anchor: [D / 2, D],
      scale: keyframes(frame, ease.inOutQuad, stretch!, ...squashes),
      fill_paint: ORANGE,
    });
    const near = y.sub(FLOOR).div(560).add(1);
    const cast = n.shape({
      geometry_kind: "ellipse",
      position: vec2(x.sub(near.mul(150)), FLOOR + 26),
      width: max(1, near.mul(300)),
      height: max(1, near.mul(44)),
      fill_paint: "#06261c",
      opacity: near.mul(0.75),
    });
    const marks = HITS.map(([f, mx]) => {
      const w = outCubic(progress(f, f + 26))
        .mul(300)
        .add(12);
      return n.shape({
        geometry_kind: "rectangle",
        position: vec2(mx, FLOOR + 96).sub(vec2(w.div(2), 0)),
        width: w,
        height: 10,
        border_radius: 5,
        fill_paint: MINT,
        opacity: when(frame.gte(f), progress(f + 4, f + 30).oneMinus(), 0),
      });
    });
    const sun = n.glow({
      threshold: 0.3,
      radius: 70,
      intensity: 0.35,
      edge: "transparent",
      source: disc(1500, FLOOR + 30, 620, YELLOW),
    });
    const scenery = stack(
      rect(250, FLOOR - 330, 190, 330, PINK, { border_radius: 95 }),
      rect(520, FLOOR - 170, 120, 170, PAPER, { border_radius: 60 }),
    );
    return stack(
      bg(MINT),
      sun,
      shadow(scenery, { dx: 10, dy: 6 }),
      rect(0, FLOOR, W, H - FLOOR, FOREST),
      cast,
      ...marks,
      n.motion_blur({ samples: 12, source: ball }),
    );
  },
});
