import { ease, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { initials, type Listing } from "./data.js";
import { enter, leave, settle, stack } from "./motion.js";
import { CUE, H, RULE, SANS, SERIF, SOFT, W, WHITE, type Layer } from "./theme.js";

const RING = 128;
const RING_Y = 362;
const NAME_Y = RING_Y + RING + 34;
const RULE_Y = NAME_Y + 118;
const FIRM_Y = RULE_Y + 28;
const TEXT_W = 1200;

/** Darkens the last shot under the card, and lifts before the loop cuts back to the start. */
export function scrim(): Layer {
  const on = tween(0, 1, CUE.scrim, 22, ease.inOutSine).sub(
    tween(0, 1, CUE.agentOut + 4, 13, ease.inOutSine),
  );
  return n.shape({
    geometry_kind: "rectangle",
    position: [0, 0],
    width: W,
    height: H,
    fill_paint: "#0B0A09",
    opacity: on.mul(0.5),
  });
}

/** The listing agent, centred: a monogram ring, the name, a short rule and the brokerage. */
export function agentCard(row: Listing): Layer {
  const ringIn = enter(CUE.agent, 24);
  const ringScale = tween(0.92, 1, CUE.agent, 30, ease.outCubic);
  const card = stack(
    n.shape({
      geometry_kind: "ellipse",
      position: [W / 2 - RING / 2, RING_Y],
      width: RING,
      height: RING,
      anchor: [RING / 2, RING / 2],
      scale: vec2(ringScale, ringScale),
      fill_enabled: false,
      stroke_enabled: true,
      stroke_width: 1.5,
      stroke_paint: WHITE,
      opacity: ringIn,
    }),
    n.text({
      content: initials(row.agent),
      font_family: SERIF,
      font_size: 58,
      letter_spacing: 1,
      color: WHITE,
      max_width: RING,
      alignment_horizontal: "center",
      position: [W / 2 - RING / 2, RING_Y + 28],
      opacity: enter(CUE.agent + 6, 20),
    }),
    n.text({
      content: row.agent,
      font_family: SERIF,
      font_size: 92,
      color: WHITE,
      max_width: TEXT_W,
      max_lines: 1,
      fit: "shrink",
      alignment_horizontal: "center",
      position: [(W - TEXT_W) / 2, NAME_Y],
      ...settle(CUE.agent + 8, 18, 0.8),
    }),
    n.shape({
      geometry_kind: "rectangle",
      position: [W / 2 - 40, RULE_Y],
      width: 80,
      height: 1.5,
      anchor: [40, 0],
      scale: vec2(tween(0, 1, CUE.agent + 16, 24, ease.inOutCubic), 1),
      fill_paint: RULE,
    }),
    n.text({
      content: row.brokerage,
      font_family: SANS,
      font_weight: 600,
      font_size: 22,
      letter_spacing: 5,
      text_transform: "uppercase",
      color: SOFT,
      max_width: TEXT_W,
      max_lines: 1,
      fit: "shrink",
      alignment_horizontal: "center",
      position: [(W - TEXT_W) / 2, FIRM_Y],
      opacity: enter(CUE.agent + 22, 20),
    }),
  );
  return leave(card, CUE.agentOut);
}
