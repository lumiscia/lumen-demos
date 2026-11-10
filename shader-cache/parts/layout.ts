import { palette } from "../../src/shared/design/palette.js";
import { beats, bump, ease } from "../motion.js";
import type { Group } from "../motion.js";

export type ProgramId = "S" | "T";
export const programs = {
  S: { x: 1200, y: 300, color: palette.orange },
  T: { x: 1200, y: 650, color: palette.blue },
} as const;
export const program = { width: 560, height: 260, columns: 4, rows: 2 } as const;
export const key = { width: 80, height: 52 } as const;
/** Where a key sits on its plan card, and where it docks on its program. */
export const slots = { S: { x: 410, y: 38 }, T: { x: 410, y: 112 } } as const;
export const dock = (index: number) => ({ x: -92, y: 104 + (index - 1) * 16 });

export const plan = { x: 110, width: 450, height: 200, rows: [330, 575, 820] } as const;

/** Seconds at which plan `index`'s key for `id` docks into its program. */
export const docked = (index: number, id: ProgramId) =>
  beats.plans[index]! + beats.launch + (id === "T" ? 0.1 : 0) + beats.flight;

/** Plans slide in from the left with overshoot, and fold back out once every key has docked. */
export function planGroup(index: number): Group {
  const start = beats.plans[index]!;
  return {
    x: `${plan.x} - 620 * (1 - ${ease("out_back", start, 0.5)}) - 700 * ${ease("in_back", beats.fold + index * 0.06, 0.5)}`,
    y: String(plan.rows[index]),
    scale: "1",
  };
}

const knocks = (id: ProgramId) =>
  [0, 1, 2].map((index) => `0.045 * ${bump(docked(index, id), 0.3)}`).join(" + ");
const lift = ease("in_out_cubic", beats.lift, beats.liftDuration);
/** The S program lifts to centre stage at 1.9×; its top-left lands at (428, 363). */
export const stage = { x: 428, y: 363, scale: 1.9 } as const;

/** Each docking key knocks its program, which swells about its centre and settles. */
export function programGroup(id: ProgramId): Group {
  const origin = programs[id];
  const knock = `(${knocks(id)})`;
  const centre = (axis: "width" | "height") => `${knock} * ${program[axis] / 2}`;
  if (id === "S")
    return {
      x: `${origin.x} + ${stage.x - origin.x} * ${lift} - ${centre("width")}`,
      y: `${origin.y} + ${stage.y - origin.y} * ${lift} - ${centre("height")}`,
      scale: `1 + ${stage.scale - 1} * ${lift} + ${knock}`,
    };
  return {
    x: `${origin.x} - ${centre("width")}`,
    y: `${origin.y} + 820 * ${ease("in_back", beats.fold + 0.1, 0.6)} - ${centre("height")}`,
    scale: `1 + ${knock}`,
  };
}
