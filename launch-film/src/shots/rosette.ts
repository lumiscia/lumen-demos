import { expr } from "../clock.js";
import type { Shape, Shot } from "../graph.js";
import { CX, CY, FOREST, MINT, ORANGE, YELLOW } from "../palette.js";

/** One ellipse fanned into a guilloche rosette. */
export const rosette: Shot = (g, t) => {
  const [w, h, gap, count] = [600, 380, 64, 72];
  const rot = `(5 * ${t.ez(4, 124, "in_out_cubic")} + 0.6 * ${t.p(110, 230)})`;
  const turn = `(${t.L} * 0.5 - 90)`;
  const geo: Shape = {
    geometry_kind: "ellipse",
    position: [CX + gap, CY - h / 2],
    width: w,
    height: h,
    anchor: [-gap, h / 2],
    fill_enabled: false,
    stroke_enabled: true,
  };
  const fan = g.shape({
    ...geo,
    stroke_paint: MINT,
    stroke_width: 3,
    rotation: expr(turn),
    repeat: { count, rotation_offset: expr(rot) },
  });
  const lead = g.shape({
    ...geo,
    stroke_paint: YELLOW,
    stroke_width: 8,
    rotation: expr(`${turn} + ${count - 1} * ${rot}`),
  });
  return g.stack(g.bg(FOREST), fan, lead, g.disc(CX, CY, 46, ORANGE));
};
