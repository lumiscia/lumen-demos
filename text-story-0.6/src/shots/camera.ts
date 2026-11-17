import { nodes as n, type Num } from "@lumiscia/lumen-shared";

import type { Layer } from "../components/bubble.js";
import { CARD_RADIUS } from "../components/metrics.js";
import { neg, sum, times } from "../lib/num.js";
import { H, W } from "../theme.js";
import { at, drift, ramp } from "../timing.js";

/** The beat of the reveal, which the camera pushes in on. */
export const REVEAL = at(9.5);

/** The screen's corners round as it leaves the edges of the frame. */
export const corner = ramp(at(2), 44).mul(CARD_RADIUS);

/** How much the screen has shrunk from the full frame: 0 at the start. */
export const away = ramp(at(2.5), 80);

const scale = drift(1, [
  { at: at(1), by: -0.04, frames: 40 },
  { at: at(2.6), by: -0.12, frames: 48 },
  { at: at(4.3), by: -0.1, frames: 44 },
  { at: at(6.4), by: -0.02, frames: 56 },
  { at: at(8.1), by: 0.035, frames: 84 },
  { at: REVEAL + 4, by: 0.095, frames: 46 },
  { at: at(11.4), by: 0.03, frames: 72 },
]);

const rotate = drift(0, [
  { at: at(1.2), by: -1.4, frames: 40 },
  { at: at(3.2), by: -3.3, frames: 48 },
  { at: at(5), by: -2.3, frames: 44 },
  { at: at(7.4), by: 1.1, frames: 96 },
  { at: REVEAL + 6, by: 3.4, frames: 46 },
  { at: at(11.5), by: 1.2, frames: 72 },
]);

/** The screen point that the frame point `to` holds, given where the last message settles. */
function aim(last: readonly [Num, Num]) {
  const lead = 150;
  return {
    x: drift(W / 2, [{ at: REVEAL + 2, by: times(sum(last[0], -W / 2), 0.12), frames: 46 }]),
    y: drift(H / 2, [
      { at: at(5), by: lead, frames: 96 },
      { at: REVEAL + 2, by: sum(last[1], -H / 2 - lead), frames: 46 },
    ]),
    toX: drift(W / 2, [{ at: REVEAL + 2, by: -20, frames: 46 }]),
    toY: drift(H / 2, [
      { at: at(5), by: -40, frames: 96 },
      { at: REVEAL + 2, by: 90, frames: 46 },
    ]),
  };
}

/**
 * The screen filmed: it fills the frame, eases back and off level into a card over the ground,
 * drifts with the thread, and pushes in toward the last message on the reveal.
 */
export function film(source: Layer, last: readonly [Num, Num]): Layer {
  const { x, y, toX, toY } = aim(last);
  const moved = n.transform({
    custom_pivot: true,
    pivot_x: x,
    pivot_y: y,
    translate_x: sum(toX, neg(x)),
    translate_y: sum(toY, neg(y)),
    scale_x: scale,
    scale_y: scale,
    rotate,
    source,
  });
  return n.shadow({
    color: "#0A0D2E",
    opacity: away.mul(0.42),
    radius: 46,
    offset_x: 16,
    offset_y: 34,
    source: moved,
  });
}
