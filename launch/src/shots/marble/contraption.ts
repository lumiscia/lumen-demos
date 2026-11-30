import { cos, nodes as n, pow, sin, vec2 } from "@lumiscia/lumen-shared";
import { disc, path, rect, type Layer } from "../../components/layers.js";
import { RUN } from "../../lib/marble/run.js";
import { fixed } from "../../lib/geometry.js";
import { BALL_R, RAIL } from "../../lib/marble/track.js";
import { GREEN, INK, MINT, PAPER, PEACH, PINK, RED, YELLOW } from "../../theme.js";
import { after, since } from "./beats.js";

const CHIME_COLORS = [YELLOW, PINK, PAPER, RED, PEACH, GREEN];
const COIL = 80;

export interface Contraption {
  readonly still: readonly Layer[];
  /** The pad's plate, which the ball lands on. */
  readonly plate: Layer;
  /** What the ball passes behind. */
  readonly front: readonly Layer[];
}

/** The paper run: what stays put, and what the ball knocks into motion. */
export function contraption(): Contraption {
  const { pad, apex, cup } = RUN;

  const bolts = [
    [apex.x, apex.y - 96],
    [apex.x, apex.y + 96],
    [cup.x - 90, cup.y - 38],
    [cup.x + 90, cup.y - 38],
  ].map(([x, y]) => disc(x!, y!, 14, INK));
  const hoop = (sweep: number) =>
    path(
      `M ${fixed(apex.x)} ${fixed(apex.y - 96)} A 30 96 0 0 ${sweep} ${fixed(apex.x)} ${fixed(apex.y + 96)}`,
      { stroke: PINK, width: 16 },
    );
  const cupArc = path(
    `M ${fixed(cup.x - 90)} ${fixed(cup.y - 38)} A 90 90 0 0 0 ${fixed(cup.x + 90)} ${fixed(cup.y - 38)}`,
    { stroke: PEACH, width: RAIL },
  );
  const rails = [
    path(RUN.railA, { stroke: PAPER, width: RAIL }),
    path(RUN.railB, { stroke: MINT, width: RAIL }),
    hoop(1),
    cupArc,
  ];

  // The spring pad dips as the ball lands on it, and rings out.
  const s = since(pad.frame);
  const dip = after(
    pad.frame,
    pow(0.88, s)
      .mul(30)
      .mul(cos(s.mul(0.62))),
  );
  const zigzag = Array.from(
    { length: 8 },
    (_, i) => `L ${i % 2 ? 28 : -28} ${fixed((-COIL * (i + 0.5)) / 8)}`,
  );
  const top = pad.y + BALL_R + 13;
  const coil = path(`M 0 0 ${zigzag.join(" ")} L 0 ${-COIL}`, {
    stroke: PAPER,
    width: 8,
    position: [pad.x + 10, top + COIL],
    scale: vec2(1, dip.div(COIL).oneMinus()),
  });
  const plate = n.shape({
    geometry_kind: "rectangle",
    position: vec2(fixed(pad.x - 85), dip.add(fixed(top - 13))),
    width: 190,
    height: 26,
    border_radius: 13,
    anchor: [95, 13],
    rotation: -5,
    fill_paint: RED,
  });
  const base = rect(pad.x - 50, top + COIL, 120, 18, INK, { border_radius: 9 });

  // Chimes that the ball brushes along the lower track.
  const [[x1, y1], [x2, y2]] = RUN.chimeRail;
  const bar = path(`M ${fixed(x1)} ${fixed(y1 - 150)} L ${fixed(x2)} ${fixed(y2 - 150)}`, {
    stroke: PAPER,
    width: 8,
  });
  const chimes = RUN.chimes.map(({ x, y, frame }, k) => {
    const swing = since(frame);
    return n.shape({
      geometry_kind: "rectangle",
      position: [x - 11, y - 158],
      width: 22,
      height: 132,
      border_radius: 11,
      anchor: [11, 8],
      rotation: after(frame, sin(swing.mul(0.42)).mul(58).mul(pow(0.95, swing))),
      fill_paint: CHIME_COLORS[k % CHIME_COLORS.length]!,
    });
  });

  return { still: [...rails, base, coil, bar, ...bolts], plate, front: [hoop(0), ...chimes] };
}
