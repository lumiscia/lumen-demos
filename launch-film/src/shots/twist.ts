import { expr } from "../clock.js";
import type { Shape, Shot } from "../graph.js";
import { INK, ORANGE, PAPER } from "../palette.js";

/** One bar, 576 copies, each turned a little more than the last. */
export const twist: Shot = (g, t) => {
  const [pitch, cols, rows] = [60, 32, 18];
  const rot = `(${t.L} * 0.045 + 0.3)`;
  const geo: Shape = {
    geometry_kind: "rectangle",
    width: 50,
    height: 14,
    border_radius: 7,
    anchor: [25, 7],
  };
  const bars = g.shape({
    position: [5, 23],
    fill_paint: PAPER,
    ...geo,
    repeat: {
      count: cols * rows,
      columns: cols,
      position_offset: [pitch, 0],
      row_offset: [0, pitch],
      rotation_offset: expr(rot),
    },
  });
  const [col, row] = [20, 9];
  const one = g.shape({
    position: [5 + col * pitch, 23 + row * pitch],
    fill_paint: INK,
    rotation: expr(`${row * cols + col} * ${rot}`),
    ...geo,
  });
  return g.stack(
    g.bg(ORANGE),
    g.shadow(g.stack(bars, one), { dx: 3, dy: 5, radius: 5, opacity: 0.25 }),
  );
};
