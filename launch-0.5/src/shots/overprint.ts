import { expr } from "../clock.js";
import type { Shape, Shot } from "../graph.js";
import { CX, CY, INK, PAPER, PINK, YELLOW } from "../palette.js";

/** Two inks crossing: where yellow prints over pink, the brand orange appears. */
export const overprint: Shot = (g, t) => {
  const d = 680;
  const xa = `(${CX - 1500} + ${1500 - 200} * spring(max(0, (${t.L} + 2) / 60), 150, 11) + ${t.L} * 0.8)`;
  const xb = `(${CX + 1500} - ${1500 - 200} * spring(max(0, (${t.L} - 4) / 60), 150, 11) - ${t.L} * 0.8)`;
  const ink = (x: string, dy: number, fill: typeof YELLOW) =>
    g.shape({
      geometry_kind: "ellipse",
      position: expr(`vec2(${x} - ${d / 2}, ${CY - d / 2 + dy})`),
      width: d,
      height: d,
      fill_paint: fill,
      motion_blur: 180,
    });
  const a = ink(xa, -40, YELLOW);
  const b = ink(xb, 40, PINK);
  const keyline: Shape = {
    geometry_kind: "ellipse",
    width: d,
    height: d,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: INK,
    stroke_width: 4,
    motion_blur: 180,
  };
  const la = g.shape({
    position: expr(`vec2(${xa} - ${d / 2} + 14, ${CY - d / 2 - 52})`),
    ...keyline,
  });
  const lb = g.shape({
    position: expr(`vec2(${xb} - ${d / 2} - 12, ${CY - d / 2 + 54})`),
    ...keyline,
  });
  const printed = g.merge(g.merge(g.bg(PAPER), a, { blend_mode: "multiply" }), b, {
    blend_mode: "multiply",
  });
  return g.stack(printed, la, lb);
};
