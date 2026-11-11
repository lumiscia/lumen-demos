import { expr } from "../clock.js";
import type { Shot } from "../graph.js";
import { CX, CY, FOREST, ORANGE, PAPER, PINK, RED, YELLOW } from "../palette.js";

const COLORS = [RED, PAPER, FOREST, YELLOW];

/** Flying through rings of dashes that grow as they pass. */
export const burst: Shot = (g, t) => {
  const [rings, spokes] = [7, 16];
  const dashes = Array.from({ length: rings }, (_, j) => {
    const u = `fract(${t.L} / 34 + ${(j / rings).toFixed(3)})`;
    const rad = `(40 * pow(44, ${u}))`;
    const [w, h] = [`max(1, 0.3 * ${rad})`, `max(1, 0.06 * ${rad})`];
    return g.shape({
      geometry_kind: "rectangle",
      position: expr(`vec2(${CX} + ${rad}, ${CY} - ${h} / 2)`),
      width: expr(w),
      height: expr(h),
      border_radius: expr(`${h} / 2`),
      anchor: expr(`vec2(0 - ${rad}, ${h} / 2)`),
      rotation: j * 9,
      fill_paint: COLORS[j % 4]!,
      opacity: expr(`clamp(${u} * 8, 0, 1)`),
      repeat: { count: spokes, rotation_offset: 360 / spokes },
    });
  });
  const core = g.disc(CX, CY, 60, ORANGE, {
    scale: expr(`vec2(1, 1) * (1 + 0.25 * sin(${t.L} * 0.4))`),
  });
  return g.stack(
    g.bg(PINK),
    g.shadow(g.stack(...dashes, core), { dx: 4, dy: 6, radius: 7, opacity: 0.25 }),
  );
};
