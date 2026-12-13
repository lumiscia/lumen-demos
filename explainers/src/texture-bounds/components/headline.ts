import { expressions as e } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { typeset, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { beats } from "../timing.js";

interface Line {
  readonly content: string;
  readonly serif: boolean;
  readonly x: number;
  readonly enter: number;
  readonly exit?: number;
}

const lines: readonly Line[] = [
  { content: "Same image.", serif: false, x: 80, enter: 0.45, exit: beats.swap },
  { content: "Less texture.", serif: true, x: 760, enter: beats.contract + 0.9, exit: beats.swap },
  { content: "Unknown bounds.", serif: false, x: 80, enter: beats.swap + 0.3 },
  { content: "Full frame.", serif: true, x: 1010, enter: beats.expand + 0.85 },
];

/** Lines rise in with overshoot and lift out together, clearing before the next pair arrives. */
export function headline(): Drawing[] {
  return lines.map((line) => {
    const rise = e.out_back(ramp(line.enter, 0.5));
    const lift = line.exit === undefined ? 0 : e.in_cubic(ramp(line.exit, 0.22));
    return typeset(
      {
        content: line.content,
        font_family: line.serif ? fonts.serif : fonts.sans,
        font_size: line.serif ? 124 : 104,
        font_weight: line.serif ? 400 : 600,
        letter_spacing: line.serif ? 0 : -4,
        position: e.vec2(
          line.x,
          plus(line.serif ? 70 : 84, rise.oneMinus().mul(60), times(lift, -50)),
        ),
      },
      {
        fill: line.serif ? palette.orange : palette.ink,
        opacity: times(ramp(line.enter, 0.15), plus(1, times(lift, -1))),
      },
    );
  });
}
