import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Listing } from "../data.js";
import { fill, render, stack, type Raster } from "../lib/draw.js";
import { initials } from "../lib/format.js";
import { enter, leave, rise } from "../lib/motion.js";
import { label, serif } from "../lib/type.js";
import { RULE, SERIF, W, WHITE } from "../theme.js";
import { CUE } from "../timing.js";

const CX = W / 2;
const RING = 128;
const RING_Y = 426;
const MONOGRAM = 58;
const RULE_W = 80;
const TEXT_W = 1200;

/** Baselines of the name and brokerage, and the rule's top. */
const NAME_Y = 610;
const RULE_Y = 642;
const FIRM_Y = 691;

/** The monogram ring, opening out from just inside its size, and the rule under the name. */
function marks(): Raster {
  const ringScale = e.tween(0.92, 1, CUE.agent, 30, "out_cubic");
  const ring = n.shape_2d({
    geometry_kind: "ellipse",
    position: [CX - RING / 2, RING_Y - RING / 2],
    width: RING,
    height: RING,
    anchor: [RING / 2, RING / 2],
    scale: e.vec2(ringScale, ringScale),
  });
  const rule = n.shape_2d({
    position: [CX - RULE_W / 2, RULE_Y],
    width: RULE_W,
    height: 1.5,
    anchor: [RULE_W / 2, 0],
    scale: e.vec2(e.tween(0, 1, CUE.agent + 16, 24, "in_out_cubic"), 1),
  });
  return render(
    n.stroke_2d({ geometry: ring, paint: WHITE, width: 1.5, opacity: enter(CUE.agent, 24) }),
    fill(rule, RULE),
  );
}

/** The listing agent, centred: a monogram ring, the name, a short rule and the brokerage. */
export function agentCard(row: Listing): Raster {
  const card = stack(
    marks(),
    serif({
      content: initials(row.agent),
      font_size: MONOGRAM,
      letter_spacing: 1,
      color: WHITE,
      alignment_horizontal: "center",
      position: [CX, RING_Y + (SERIF.cap * MONOGRAM) / 2],
      opacity: enter(CUE.agent + 6, 20),
    }),
    serif({
      content: row.agent,
      font_size: 92,
      color: WHITE,
      max_width: TEXT_W,
      max_lines: 1,
      fit: "shrink",
      alignment_horizontal: "center",
      position: [CX, NAME_Y],
      ...rise(CUE.agent + 8, { by: 18, stagger: 0.8 }),
    }),
    label({
      content: row.brokerage,
      font_size: 22,
      letter_spacing: 5,
      max_width: TEXT_W,
      alignment_horizontal: "center",
      position: [CX, FIRM_Y],
      opacity: enter(CUE.agent + 22, 20),
    }),
  );
  return leave(card, CUE.agentOut);
}
