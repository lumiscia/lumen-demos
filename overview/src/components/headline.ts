import { expressions as e } from "@lumiscia/lumen-shared";

import { textWidth } from "../lib/fonts.js";
import { HEAVY, MARGIN, WHITE } from "../theme.js";
import { draw, filled, rect } from "./draw.js";
import { masked, stack, type Layer } from "./layers.js";
import { text } from "./text.js";

const SIZE = 230;
const BASE = 290;
const ROLL = 12;

/** "`to` it." as the headline. Given `from`, that verb rolls off above it as `to` rolls up. */
export function headline(to: string, from?: string): Layer {
  const line = { x: MARGIN, size: SIZE, weight: HEAVY } as const;
  if (from === undefined) {
    return text({ ...line, content: `${to} it.`, baseline: BASE });
  }
  const after = (word: string): number => MARGIN + textWidth(`${word} `, SIZE, HEAVY);
  const up = e.tween(0, 1, 0, ROLL, "out_expo");
  const lift = SIZE * 1.2;
  const verbs = stack(
    text({ ...line, content: from, baseline: up.mul(-lift).add(BASE), motion_blur: 180 }),
    text({ ...line, content: to, baseline: up.mul(-lift).add(BASE + lift), motion_blur: 180 }),
  );
  const wide = Math.max(textWidth(from, SIZE, HEAVY), textWidth(to, SIZE, HEAVY));
  const slot = rect({
    x: MARGIN - 20,
    y: BASE - 0.86 * SIZE,
    width: wide + 40,
    height: SIZE * 1.16,
  });
  return stack(
    masked(verbs, draw(filled(slot, WHITE))),
    text({
      ...line,
      content: "it.",
      x: e.tween(after(from), after(to), 0, ROLL, "out_expo"),
      baseline: BASE,
    }),
  );
}
