import { text } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { eased } from "../lib/motion.js";
import { beats } from "../timing.js";

const lines = [
  { content: "Compile once.", enter: beats.compile + 0.2, exit: beats.lift },
  { content: "Keep what works.", enter: beats.peel + 0.65, exit: Infinity },
] as const;

/** Each line rises in on the beat that proves it, and lifts out before the next arrives. */
export function headline() {
  return lines.map(({ content, enter, exit }) => {
    const rise = eased("out_back", enter, 0.5);
    const lift = exit === Infinity ? 0 : eased("in_cubic", exit, 0.25);
    return text({
      content,
      position: point(80, plus(60, rise.oneMinus().mul(60), times(lift, -50))),
      font_family: fonts.serif,
      font_size: 140,
      color: palette.ink,
      opacity: times(ramp(enter, 0.15), plus(1, times(lift, -1))),
    });
  });
}
