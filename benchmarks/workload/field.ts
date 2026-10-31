import { colors, cycle, layout } from "./constants.js";
import { at, bump, outCubic, progress, window } from "./motion.js";
import { add, clamp, div, modulo, mul, subtract, time } from "./scalar.js";
import type { Scalar } from "./scalar.js";
import { ejections, type Shot } from "./shots.js";
import type { Layer } from "./types.js";

/**
 * The incoming field grows from the right while the outgoing one shrinks from the same edge,
 * so consecutive fields never overlap and the staircase wipe needs no depth ordering.
 */
export function field(shot: Shot, index: number): Layer[] {
  const layers: Layer[] = [];
  for (let strip = 0; strip < 6; strip++) {
    const delay = strip * 0.045;
    const arrive = outCubic(progress(index, delay, 0.5));
    const leave = outCubic(progress(index, cycle.shotSeconds + delay, 0.5));
    const edge = subtract(1920, mul(layout.fieldWidth, arrive));
    const visible = window(index, 0, cycle.shotSeconds + 0.8);
    const y = strip * layout.stripHeight;
    layers.push(
      {
        id: `shot-${index}-strip-${strip}`,
        kind: "rectangle",
        width: layout.fieldWidth,
        height: layout.stripHeight,
        color: shot.field,
        ...at(edge, y),
        scaleX: subtract(arrive, leave),
        opacity: visible,
      },
      {
        id: `shot-${index}-edge-${strip}`,
        kind: "rectangle",
        width: 6,
        height: layout.stripHeight,
        color: colors.ink,
        ...at(subtract(edge, 3), y),
        opacity: visible,
      },
    );
  }
  return layers;
}

/** One slot serves every shot; it widens each time a card is pushed through it. */
export function slot(): Layer[] {
  const beat = modulo(time, cycle.shotSeconds);
  const opening: Scalar = add(
    1,
    ...ejections.map((start) => mul(0.9, bump(clamp(div(subtract(beat, start - 0.06), 0.32))))),
  );
  const part = (id: string, width: number, color: Layer["color"], inset: number): Layer => ({
    id,
    kind: "rectangle",
    width,
    height: layout.slotHeight - inset * 2,
    radius: width / 2,
    color,
    ...at(subtract(layout.slotX, mul(width / 2, opening)), layout.slotTop + inset),
    scaleX: opening,
  });
  return [part("slot", 44, colors.ink, 0), part("slot-light", 10, colors.paper, 16)];
}
