import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { text } from "../../src/shared/graph/scene.js";
import { beats, ease, ramp } from "../motion.js";

const lines = [
  { content: "Compile once.", enter: beats.compile + 0.2, exit: beats.lift },
  { content: "Keep what works.", enter: beats.peel + 0.65, exit: Infinity },
] as const;

/** Each line rises in on the beat that proves it, and lifts out before the next arrives. */
export function headline(composition: Composition): CompositionNode[] {
  return lines.map(({ content, enter, exit }) => {
    const rise = ease("out_back", enter, 0.5);
    const lift = exit === Infinity ? "0" : ease("in_cubic", exit, 0.25);
    return text(composition, {
      content,
      position: `=vec2(80, 60 + 60 * (1 - ${rise}) - 50 * ${lift})` as const,
      font_family: fonts.serif,
      font_size: 140,
      color: palette.ink,
      opacity: `=${ramp(enter, 0.15)} * (1 - ${lift})` as const,
    });
  });
}
