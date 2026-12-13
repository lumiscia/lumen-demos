import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { black, pick, stack, type Layer } from "../components/layers.js";
import { arrow } from "../components/marks.js";
import { arrive, move } from "../components/motion.js";
import { THESIS } from "../components/poster.js";
import { breakup, screen } from "../components/screen.js";
import { label } from "../components/text.js";
import { count, pulse, words } from "../lib/signals.js";
import {
  BLACK,
  HEAVY,
  MONO,
  MONO_ADVANCE,
  ORANGE,
  PINK,
  SANS,
  SERIF,
  W,
  WHITE,
  type Font,
  type Hex,
} from "../theme.js";
import { beat } from "../track.js";
import type { Shot } from "./shot.js";

interface Look {
  readonly family: Font;
  readonly weight: number;
  readonly size: number;
  readonly color: Hex;
  readonly rotation: number;
  readonly upper: boolean;
}

const PLAIN: Look = {
  family: SANS,
  weight: HEAVY,
  size: 200,
  color: WHITE,
  rotation: 0,
  upper: false,
};
// One param is rewritten on each hit, and the sentence is that node.
const EDITS: readonly {
  readonly six: number;
  readonly code: string;
  readonly look: Partial<Look>;
}[] = [
  { six: 0, code: `"font_weight": ${HEAVY}`, look: {} },
  { six: 1, code: '"font_weight": 900', look: { weight: 900 } },
  {
    six: 4,
    code: '"font_family": "Instrument Serif"',
    look: { family: SERIF, weight: 400, size: 250 },
  },
  { six: 7, code: '"font_size": 96', look: { size: 96 } },
  { six: 9, code: `"color": "${PINK}"`, look: { color: PINK } },
  { six: 11, code: '"rotation": -6', look: { rotation: -6 } },
  { six: 12, code: '"text_transform": "uppercase"', look: { upper: true, size: 172 } },
  { six: 15, code: `"font_weight": ${HEAVY}`, look: {} },
];

const BASE = 380;
const CODE = { size: 50, x: 400, pitch: 74, first: 630 } as const;

/** The sentence in one of the looks the edits give it. */
function sentence(look: Partial<Look>): Layer {
  const { family, weight, size, color, rotation, upper } = { ...PLAIN, ...look };
  return n.text({
    content: THESIS,
    font_family: family,
    font_weight: weight,
    font_size: size,
    color,
    position: [W / 2, BASE - (200 - size) * 0.3],
    alignment_horizontal: "center",
    alignment_vertical: "baseline",
    anchor: [0, -0.355 * size],
    rotation,
    text_transform: upper ? "uppercase" : "none",
    font_features: { liga: 0, dlig: 0 },
  });
}

/** The file is edited, and the sentence it describes changes with it. */
export const edit: Shot = {
  name: "edit",
  sixteenths: 16,
  enter: 8,
  build(t) {
    const at = EDITS.map(({ six }) => beat(t, six));
    const changes = at.slice(1);
    const looks = move(pick(count(changes), ...EDITS.map(({ look }) => sentence(look))), {
      pivot: [W / 2, BASE - 70],
      scale: pulse(changes, 6, 0.06).add(1),
    });

    const { size, x, pitch, first } = CODE;
    const code = (content: string, row: number) =>
      label({ content, x, baseline: first + row * pitch, size });
    const changed = n.text({
      content: words(
        at,
        EDITS.map(({ code: line }) => line),
      ),
      font_family: MONO,
      font_weight: 600,
      font_size: size,
      color: BLACK,
      position: [x + 4 * size * MONO_ADVANCE, first + 3 * pitch],
      alignment_vertical: "baseline",
      highlight: {
        paint: e.when(pulse(changes, 3).gt(0.01), e.hex(ORANGE), e.hex(WHITE)),
        padding: [16, 8],
      },
      font_features: { liga: 0, calt: 0 },
    });
    const pointer = arrow({
      points: [
        [x + 1190, first + 3 * pitch - 16],
        [x + 1400, first + 3 * pitch - 30],
        [W / 2 + 760, BASE + 200],
        [W / 2 + 560, BASE + 80],
      ],
      trim: e.tween(0, 1, 2, 12, "out_cubic"),
      march: e.frame.mul(1.5),
    });
    const whole = stack(
      black(),
      looks,
      code('{ "type": "text",', 0),
      code('  "params": {', 1),
      code(`    "content": "${THESIS}",`, 2),
      changed,
      code("  } }", 4),
      pointer,
    );
    const glitched = screen(whole, { ...breakup(t.frames, 3), split: pulse(changes, 3, 8) });
    return arrive(glitched, [0, 1], 8);
  },
};
