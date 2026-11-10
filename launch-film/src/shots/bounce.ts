import { expr, type Keyframe } from "../clock.js";
import type { Shot } from "../graph.js";
import { FOREST, H, MINT, ORANGE, PAPER, PINK, W, YELLOW } from "../palette.js";

const FLOOR = 780;
const HITS = [
  [0, 180],
  [17, 640],
  [31, 1050],
  [42, 1380],
  [50, 1610],
] as const;
const APEX = [250, 520, 700, 790];

/** A ball with squash, stretch and true motion blur. */
export const bounce: Shot = (g, t) => {
  const d = 240;
  const ykeys: Keyframe[] = [];
  const skeys: Keyframe[] = [];
  HITS.forEach(([f], i) => {
    ykeys.push([f, FLOOR, "out_quad"]);
    skeys.push([f - 2, "vec2(0.92, 1.1)"], [f, "vec2(1.28, 0.72)"], [f + 3, "vec2(0.92, 1.1)"]);
    if (i < APEX.length) {
      const mid = (f + HITS[i + 1]![0]) / 2;
      ykeys.push([mid, APEX[i]!, "in_quad"]);
      skeys.push([mid, "vec2(1, 1)"]);
    }
  });
  const x = `(180 + 1540 * ${t.p(0, 54)})`;
  const y = t.kf(ykeys, "linear");
  const ball = g.shape({
    geometry_kind: "ellipse",
    position: expr(`vec2(${x} - ${d / 2}, ${y} - ${d})`),
    width: d,
    height: d,
    anchor: [d / 2, d],
    scale: expr(t.kf(skeys, "in_out_quad")),
    fill_paint: ORANGE,
  });
  const near = `(1 - (${FLOOR} - ${y}) / 560)`;
  const cast = g.shape({
    geometry_kind: "ellipse",
    position: expr(`vec2(${x} - 150 * ${near}, ${FLOOR + 26})`),
    width: expr(`max(1, 300 * ${near})`),
    height: expr(`max(1, 44 * ${near})`),
    fill_paint: "#06261c",
    opacity: expr(`0.75 * ${near}`),
  });
  const marks = HITS.map(([f, mx]) => {
    const w = `(12 + 300 * ${t.ez(f, f + 26, "out_cubic")})`;
    return g.shape({
      geometry_kind: "rectangle",
      position: expr(`vec2(${mx} - ${w} / 2, ${FLOOR + 96})`),
      width: expr(w),
      height: 10,
      border_radius: 5,
      fill_paint: MINT,
      opacity: expr(`if(${t.L} >= ${f}, 1 - ${t.p(f + 4, f + 30)}, 0)`),
    });
  });
  const sun = g.fx("glow", g.disc(1500, FLOOR + 30, 620, YELLOW), {
    threshold: 0.3,
    radius: 70,
    intensity: 0.35,
    edge: "transparent",
  });
  const scenery = g.stack(
    g.rect(250, FLOOR - 330, 190, 330, PINK, { border_radius: 95 }),
    g.rect(520, FLOOR - 170, 120, 170, PAPER, { border_radius: 60 }),
  );
  return g.stack(
    g.bg(MINT),
    sun,
    g.shadow(scenery, { dx: 10, dy: 6 }),
    g.rect(0, FLOOR, W, H - FLOOR, FOREST),
    cast,
    ...marks,
    g.fx("motion_blur", ball, { samples: 12 }),
  );
};
