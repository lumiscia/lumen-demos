import { eased } from "../../lib/clock.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { beats } from "../timing.js";
import { bump } from "./motion.js";
import type { Group } from "./motion.js";

export type ProgramId = "S" | "T";
export const programs = {
  S: { x: 1200, y: 300, color: palette.orange },
  T: { x: 1200, y: 650, color: palette.blue },
} as const;
export const program = { width: 560, height: 260, columns: 4, rows: 2 } as const;
export const key = { width: 80, height: 52 } as const;
/** Where a key sits on its plan card. */
export const slots = { S: { x: 410, y: 38 }, T: { x: 410, y: 112 } } as const;
/** Where plan `index`'s key docks on its program, in the program's local pixels. */
export const dock = (index: number) => ({ x: -92, y: 104 + (index - 1) * 16 });

export const plan = { x: 110, width: 450, height: 200, rows: [330, 575, 820] } as const;
export const planIndices = [0, 1, 2] as const;

/** Seconds at which plan `index`'s key for `id` launches from its card. */
export const launched = (index: number, id: ProgramId) =>
  beats.plans[index]! + beats.launch + (id === "T" ? 0.1 : 0);

/** Seconds at which plan `index`'s key for `id` docks into its program. */
export const docked = (index: number, id: ProgramId) => launched(index, id) + beats.flight;

/** Plans slide in from the left with overshoot, and fold back out once every key has docked. */
export function planGroup(index: number): Group {
  const start = beats.plans[index]!;
  return {
    x: eased("out_back", start, 0.5)
      .oneMinus()
      .mul(-620)
      .add(plan.x)
      .sub(eased("in_back", beats.fold + index * 0.06, 0.5).mul(700)),
    y: plan.rows[index]!,
    scale: 1,
  };
}

/** The S program lifts to centre stage at 1.9×, its top left landing at (428, 363). */
export const stage = { x: 428, y: 363, scale: 1.9 } as const;

/** Each docking key knocks its program, which swells about its centre and settles. */
export function programGroup(id: ProgramId): Group {
  const origin = programs[id];
  const knock = plus(...planIndices.map((index) => bump(docked(index, id), 0.3).mul(0.045)));
  const centre = (axis: "width" | "height") => times(knock, -program[axis] / 2);
  if (id === "S") {
    const lift = eased("in_out_cubic", beats.lift, beats.liftDuration);
    return {
      x: plus(origin.x, lift.mul(stage.x - origin.x), centre("width")),
      y: plus(origin.y, lift.mul(stage.y - origin.y), centre("height")),
      scale: plus(1, lift.mul(stage.scale - 1), knock),
    };
  }
  return {
    x: plus(origin.x, centre("width")),
    y: plus(origin.y, eased("in_back", beats.fold + 0.1, 0.6).mul(820), centre("height")),
    scale: plus(1, knock),
  };
}
