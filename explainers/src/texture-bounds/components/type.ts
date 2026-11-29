import { ease, inCubic, outBack, round } from "@lumiscia/lumen-shared";
import { rect, text } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { allocatedFraction } from "../lib/envelope.js";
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
export function headline() {
  return lines.map((line) => {
    const rise = outBack(ramp(line.enter, 0.5));
    const lift = line.exit ? inCubic(ramp(line.exit, 0.22)) : 0;
    return text({
      content: line.content,
      font_family: line.serif ? fonts.serif : fonts.sans,
      font_size: line.serif ? 124 : 104,
      font_weight: line.serif ? 400 : 600,
      letter_spacing: line.serif ? 0 : -4,
      color: line.serif ? palette.orange : palette.ink,
      position: point(
        line.x,
        plus(line.serif ? 70 : 84, rise.oneMinus().mul(60), times(lift, -50)),
      ),
      opacity: times(ramp(line.enter, 0.15), plus(1, times(lift, -1))),
    });
  });
}

const track = { x: 470, y: 1004, width: 1360 } as const;
const label = { font_family: fonts.mono, font_size: 26, color: palette.ink } as const;

/** Sum of the three allocations, including the one layer that falls back to full frame. */
export function meter() {
  const value = allocatedFraction.expr;
  return [
    text({ ...label, content: "TEXTURE AREA", position: [88, 988] }),
    text({
      ...label,
      content: round(times(value, 100)),
      position: [300, 988],
      max_width: 80,
      alignment_horizontal: "right",
    }),
    text({ ...label, content: "%", position: [386, 988] }),
    rect({
      position: [track.x, track.y + 6],
      width: track.width,
      height: 2,
      fill_paint: palette.muted,
    }),
    rect({
      position: [track.x, track.y],
      width: track.width,
      height: 14,
      fill_paint: palette.ink,
      scale: point(times(value, ease(ease.outCubic, ramp(0, 0.8))), 1),
    }),
  ];
}
