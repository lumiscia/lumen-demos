import { expressions as e } from "@lumiscia/lumen-shared";
import { eased, ramp } from "../../lib/clock.js";
import { typeset, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { beats } from "../timing.js";

const lines = [
  { content: "Compile once.", enter: beats.compile + 0.2, exit: beats.lift },
  { content: "Keep what works.", enter: beats.peel + 0.65 },
] as const;

/** Each line rises in on the beat that proves it, and lifts out before the next arrives. */
export function headline(): Drawing[] {
  return lines.map((line) => {
    const rise = eased("out_back", line.enter, 0.5);
    const lift = "exit" in line ? eased("in_cubic", line.exit, 0.25) : 0;
    return typeset(
      {
        content: line.content,
        position: e.vec2(80, plus(60, rise.oneMinus().mul(60), times(lift, -50))),
        font_family: fonts.serif,
        font_size: 140,
      },
      { fill: palette.ink, opacity: times(ramp(line.enter, 0.15), plus(1, times(lift, -1))) },
    );
  });
}
