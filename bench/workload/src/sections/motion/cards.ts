import { colors, cycle, layout } from "./constants.js";
import { attach, bump, lerp, outBack, outCubic, progress, since, window } from "./motion.js";
import type { Pose } from "./motion.js";
import { add, cube, mul, subtract } from "./scalar.js";
import type { Scalar } from "./scalar.js";
import { ejections, knocks, targets } from "./shots.js";
import type { Shot } from "./shots.js";
import type { Layer } from "./types.js";

const card = { width: 360, height: 220, radius: 12, shadow: 12 } as const;
const hole = { x: 292, y: 20 } as const;
const fallSeconds = 0.75;
const releaseSeconds = 0.7;

/**
 * A card leaves the slot small and spinning, overshoots into place, rides the field leftward,
 * then is knocked down when the next field's edge sweeps across it.
 */
function pose(index: number, slot: number): Pose {
  const target = targets[slot]!;
  const start = ejections[slot]!;
  const enter = outBack(progress(index, start, 0.62));
  const fall = progress(index, knocks[slot]!, fallSeconds);
  return {
    x: add(lerp(layout.slotX - 15, target.x, enter), mul(-36, since(index, start)), mul(-90, fall)),
    y: add(lerp(target.y + 100, target.y, enter), mul(1250, fall, fall)),
    angle: add(target.landing, mul(target.spin, subtract(1, enter)), mul(target.fall, fall)),
    scale: add(0.08, mul(0.92, enter)),
    opacity: window(index, start, knocks[slot]! + fallSeconds),
  };
}

/** Each released chip lands in its shot's group of the tally row; groups advance one place per shot. */
function rowX(index: number, slot: number): Scalar {
  const advance = [1, 2, 3].map((shots) =>
    outCubic(progress(index, shots * cycle.shotSeconds, 0.5)),
  );
  const exit = cube(progress(index, cycle.seconds - 0.6, 0.5));
  return add(
    layout.rowX + 3 * layout.groupPitch + slot * layout.chipPitch,
    mul(-layout.groupPitch, add(...advance)),
    mul(-700, exit),
  );
}

/** The punched chip rides its card, then arcs out of the hole and down onto the rail. */
function chip(shot: Shot, index: number, slot: number, card: Pose): Layer {
  const radius = layout.chip / 2;
  const centre = attach(card, hole.x + radius, hole.y + radius);
  const release = progress(index, ejections[slot]! + 0.66, releaseSeconds);
  const arc = bump(release);
  const scale = lerp(card.scale, add(1, mul(0.35, arc)), release);
  return {
    id: `shot-${index}-chip-${slot}`,
    kind: "ellipse",
    width: layout.chip,
    height: layout.chip,
    color: shot.chip,
    x: subtract(
      lerp(centre.x, add(rowX(index, slot), radius), outCubic(release)),
      mul(radius, scale),
    ),
    y: subtract(
      add(lerp(centre.y, layout.railY - radius - 6, release), mul(-170, arc)),
      mul(radius, scale),
    ),
    scaleX: scale,
    scaleY: scale,
    rotation: 0,
    opacity: window(index, ejections[slot]!, cycle.seconds - 0.08),
  };
}

/** Card layers, plus the chips they release, which travel above every card. */
export function cards(shot: Shot, index: number): { cards: Layer[]; chips: Layer[] } {
  const chips: Layer[] = [];
  const layers = shot.words.flatMap((word, slot): Layer[] => {
    const id = `shot-${index}-card-${slot}`;
    const paper = slot === 1 ? shot.accent : colors.paper;
    const ink = paper === colors.paper || paper === colors.orange ? colors.ink : colors.paper;
    const at = pose(index, slot);
    chips.push(chip(shot, index, slot, at));
    return [
      {
        id: `${id}-shadow`,
        kind: "rectangle",
        width: card.width,
        height: card.height,
        radius: card.radius,
        color: colors.ink,
        ...attach(at, card.shadow, card.shadow),
      },
      {
        id: `${id}-paper`,
        kind: "rectangle",
        width: card.width,
        height: card.height,
        radius: card.radius,
        color: paper,
        ...attach(at, 0, 0),
      },
      {
        id: `${id}-hole`,
        kind: "ellipse",
        width: layout.chip,
        height: layout.chip,
        color: shot.field,
        ...attach(at, hole.x, hole.y),
      },
      {
        id: `${id}-rule`,
        kind: "rectangle",
        width: 240,
        height: 2,
        color: ink,
        ...attach(at, 28, 70),
      },
      {
        id: `${id}-number`,
        kind: "text",
        content: `0${slot + 1}`,
        font: "Geist Mono",
        size: 22,
        weight: 400,
        color: ink,
        ...attach(at, 28, 22),
      },
      {
        id: `${id}-word`,
        kind: "text",
        content: word,
        font: "Instrument Serif",
        size: 54,
        weight: 400,
        color: ink,
        ...attach(at, 26, 104),
      },
    ];
  });
  return { cards: layers, chips };
}
