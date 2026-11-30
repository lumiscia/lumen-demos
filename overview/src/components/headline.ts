import { ease, tween } from "@lumiscia/lumen-shared";

import { measure } from "../lib/measure.js";
import { HEAVY, M, WHITE } from "../theme.js";
import { masked, stack, type Layer } from "./layers.js";
import { rect } from "./shapes.js";
import { text } from "./text.js";

const SIZE = 230;
const BASE = 290;
const ROLL = 12;

/** "`to` it." as the headline. Given `from`, that verb rolls off above it as `to` rolls up. */
export function headline(to: string, from?: string): readonly Layer[] {
  const line = { x: M, size: SIZE, weight: HEAVY } as const;
  if (from === undefined) {
    return [text({ ...line, content: `${to} it.`, baseline: BASE })];
  }
  const after = (word: string): number => M + measure(`${word} `, SIZE, HEAVY).width;
  const up = tween(0, 1, 0, ROLL, ease.outExpo);
  const lift = SIZE * 1.2;
  const pair = stack(
    text({ ...line, content: from, baseline: up.mul(-lift).add(BASE), motion_blur: 180 }),
    text({ ...line, content: to, baseline: up.mul(-lift).add(BASE + lift), motion_blur: 180 }),
  );
  const wide = Math.max(measure(from, SIZE, HEAVY).width, measure(to, SIZE, HEAVY).width);
  return [
    masked(
      pair,
      rect({
        x: M - 20,
        y: BASE - 0.86 * SIZE,
        width: wide + 40,
        height: SIZE * 1.16,
        fill: WHITE,
      }),
    ),
    text({
      ...line,
      content: "it.",
      x: tween(after(from), after(to), 0, ROLL, ease.outExpo),
      baseline: BASE,
    }),
  ];
}
