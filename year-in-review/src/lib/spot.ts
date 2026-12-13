import type { Num } from "@lumiscia/lumen-shared";

import { lift } from "./motion.js";

/** A point whose coordinates may be measured by the engine. */
export type Spot = readonly [Num, Num];

/** `offset` turned clockwise by `degrees`, then moved to `origin`. */
export function along(origin: Spot, offset: Spot, degrees: number): Spot {
  const r = (degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(r), Math.sin(r)];
  const [dx, dy] = [lift(offset[0]), lift(offset[1])];
  return [dx.mul(c).sub(dy.mul(s)).add(origin[0]), dx.mul(s).add(dy.mul(c)).add(origin[1])];
}
