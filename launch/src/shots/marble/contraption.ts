import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { circle, fill, group, outline, rect, stroke, type Drawing } from "../../components/draw.js";
import { RUN } from "../../lib/marble/run.js";
import { BALL_R, RAIL } from "../../lib/marble/track.js";
import { GREEN, INK, MINT, PAPER, PEACH, PINK, RED, YELLOW } from "../../theme.js";
import { after, since } from "./beats.js";

const CHIME_COLORS = [YELLOW, PINK, PAPER, RED, PEACH, GREEN];
const COIL = 80;
/** How far above the lower track the chimes hang. */
const HANG = 150;

export interface Contraption {
  /** What stays put. */
  readonly still: Drawing;
  /** The pad's plate, which the ball lands on. */
  readonly plate: Drawing;
  /** What the ball passes behind: the hoop's near half and the chimes. */
  readonly front: Drawing;
}

/** The paper run: what stays put, and what the ball knocks into motion. */
export function contraption(): Contraption {
  const { pad, apex, cup } = RUN;

  const bolts = [
    [apex.x, apex.y - 96],
    [apex.x, apex.y + 96],
    [cup.x - 90, cup.y - 38],
    [cup.x + 90, cup.y - 38],
  ].map(([x, y]) => fill(circle(x!, y!, 14), INK));
  const hoop = (sweep: 0 | 1) =>
    stroke(
      outline(`M ${apex.x} ${apex.y - 96} A 30 96 0 0 ${sweep} ${apex.x} ${apex.y + 96}`),
      PINK,
      16,
    );
  const cupArc = stroke(
    outline(`M ${cup.x - 90} ${cup.y - 38} A 90 90 0 0 0 ${cup.x + 90} ${cup.y - 38}`),
    PEACH,
    RAIL,
  );
  const rails = [
    stroke(outline(RUN.railA), PAPER, RAIL),
    stroke(outline(RUN.railB), MINT, RAIL),
    hoop(1),
    cupArc,
  ];

  // The spring pad dips as the ball lands on it, and rings out.
  const ring = since(pad.frame);
  const dip = after(
    pad.frame,
    e
      .pow(0.88, ring)
      .mul(30)
      .mul(e.cos(ring.mul(0.62))),
  );
  const zigzag = Array.from(
    { length: 8 },
    (_, i) => `L ${i % 2 ? 28 : -28} ${(-COIL * (i + 0.5)) / 8}`,
  );
  const top = pad.y + BALL_R + 13;
  const coil = outline(`M 0 0 ${zigzag.join(" ")} L 0 ${-COIL}`, {
    position: [pad.x + 10, top + COIL],
    scale: e.vec2(1, dip.div(COIL).oneMinus()),
  });
  const plate = n.shape_2d({
    position: e.vec2(pad.x - 85, dip.add(top - 13)),
    width: 190,
    height: 26,
    border_radius: 13,
    anchor: [95, 13],
    rotation: -5,
  });
  const base = rect(pad.x - 50, top + COIL, 120, 18, { border_radius: 9 });

  // Chimes the ball brushes along the lower track.
  const [[x1, y1], [x2, y2]] = RUN.chimeRail;
  const bar = outline(`M ${x1} ${y1 - HANG} L ${x2} ${y2 - HANG}`);
  const chimes = RUN.chimes.map(({ x, y, frame }, k) => {
    const swing = since(frame);
    const chime = n.shape_2d({
      position: [x - 11, y - HANG - 8],
      width: 22,
      height: 132,
      border_radius: 11,
      anchor: [11, 8],
      rotation: after(frame, e.sin(swing.mul(0.42)).mul(58).mul(e.pow(0.95, swing))),
    });
    return fill(chime, CHIME_COLORS[k % CHIME_COLORS.length]!);
  });

  return {
    still: group(
      ...rails,
      fill(base, INK),
      stroke(coil, PAPER, 8),
      stroke(bar, PAPER, 8),
      ...bolts,
    ),
    plate: fill(plate, RED),
    front: group(hoop(0), ...chimes),
  };
}
