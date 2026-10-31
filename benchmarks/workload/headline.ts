import { colors, cycle } from "./constants.js";
import { at, outBack, progress } from "./motion.js";
import { add, clamp, cube, mul, subtract } from "./scalar.js";
import type { Shot } from "./shots.js";
import type { Layer, TextLayer } from "./types.js";

type Line = Pick<TextLayer, "content" | "font" | "size" | "weight"> & { x: number; y: number };

/**
 * Lines rise in with overshoot just after the field edge starts moving, and lift out as the next
 * field arrives. The outgoing line is gone before its replacement starts, so type never overlaps.
 */
export function headline(shot: Shot, index: number): Layer[] {
  const lines: Line[] = [
    { content: shot.first, font: "Instrument Serif", size: 230, weight: 400, x: 100, y: 120 },
    { content: shot.second, font: "Geist", size: 96, weight: 600, x: 106, y: 400 },
    {
      content: `STUDIES IN MOTION / 0${index + 1}`,
      font: "Geist Mono",
      size: 24,
      weight: 400,
      x: 112,
      y: 560,
    },
  ];
  return lines.map((line, order): Layer => {
    const start = 0.24 + order * 0.06;
    const enter = outBack(progress(index, start, 0.45));
    const leave = cube(progress(index, cycle.shotSeconds + order * 0.03, 0.16));
    const { x, y, ...type } = line;
    return {
      id: `shot-${index}-line-${order}`,
      kind: "text",
      color: colors.ink,
      ...type,
      ...at(x, add(y, mul(70, subtract(1, enter)), mul(-50, leave))),
      opacity: mul(clamp(mul(3, progress(index, start, 0.45))), subtract(1, leave)),
    };
  });
}
