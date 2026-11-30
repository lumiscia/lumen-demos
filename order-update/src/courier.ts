import { ease, floor, frame, mod, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { BOIL, ink, sketch, stack, VARIANTS, type Layer } from "./boil.js";
import { pose } from "./pose.js";
import { ACCENT, ENTER_AT, INK, INK_SOFT, LEAVE_AT, LINE, ROAD_Y, SKY } from "./theme.js";

/** Drawings per turn of the cranks, each held for two frames as hand animation is. */
const POSES = 10;
const HOLD = 2;
const SCALE = 1.14;

/**
 * The courier on a bicycle, parcel in the basket. It rides in from the left, keeps station while
 * the street scrolls under it, and rides out to the right.
 */
export function courier(): Layer {
  const x = tween(-300, 760, ENTER_AT, 58, ease.outCubic).add(
    tween(0, 1460, LEAVE_AT, 44, ease.inCubic),
  );
  // Leaning back as it brakes in and forward as it pushes off.
  const lean = tween(-4, 0, ENTER_AT + 20, 40, ease.outBack).add(
    tween(0, 5, LEAVE_AT - 6, 24, ease.inOutSine),
  );
  const placed = { position: vec2(x, ROAD_Y), rotation: lean, scale: [SCALE, SCALE] as const };
  const drawings = VARIANTS.flatMap((v) =>
    Array.from({ length: POSES }, (_, i) => {
      const p = pose(i, POSES);
      const d = {
        far: sketch(p.far, v, 2),
        bike: sketch(p.bike, v, 3),
        spokes: sketch(p.spokes, v, 4),
        parcel: sketch(p.parcel, v, 5),
        tape: sketch(p.tape, v, 6),
        basket: sketch(p.basket, v, 7),
        rider: sketch(p.rider, v, 8),
      };
      return stack(
        // A halo of sky under every line, so the courier reads clear of the street behind it.
        ink([d.far, d.bike, d.parcel, d.basket, d.rider].join(" "), {
          paint: SKY,
          width: LINE + 16,
          ...placed,
        }),
        ink(d.far, { paint: INK_SOFT, width: LINE, ...placed }),
        ink(d.bike, { paint: INK, width: LINE, ...placed }),
        ink(d.spokes, { paint: INK, width: LINE - 2.5, ...placed }),
        n.path({
          data: d.parcel,
          fill_paint: ACCENT,
          stroke_enabled: true,
          stroke_paint: INK,
          stroke_width: LINE,
          ...placed,
        }),
        ink(d.tape, { paint: INK, width: LINE - 2, ...placed }),
        ink(d.basket, { paint: INK, width: LINE - 1, ...placed }),
        ink(d.rider, { paint: INK, width: LINE, ...placed }),
      );
    }),
  );
  const drawing = mod(floor(frame.div(HOLD)), POSES).add(BOIL.mul(POSES));
  return n.switch({ selected_layer: drawing, layers: drawings });
}
