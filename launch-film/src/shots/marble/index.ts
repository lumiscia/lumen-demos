import { expr } from "../../clock.js";
import { circleD } from "../../geometry.js";
import type { Shot } from "../../graph.js";
import {
  FOREST,
  GREEN,
  H,
  INK,
  MINT,
  ORANGE,
  PAPER,
  PEACH,
  PINK,
  RED,
  W,
  YELLOW,
} from "../../palette.js";
import { RUN } from "./simulation.js";
import { BALL_R, RAIL } from "./track.js";

export const MARBLE_LENGTH = RUN.length;

const CHIME_COLORS = [YELLOW, PINK, PAPER, RED, PEACH, GREEN];
const SHADOW = { dx: 6, dy: 9, radius: 10, opacity: 0.34 };

/** One take: a ball runs a paper contraption and switches on every lamp it passes. */
export const marble: Shot = (g, t) => {
  const r = BALL_R;
  const { pad, apex, cup } = RUN;
  const since = (f: number) => `max(0, ${t.L} - ${f.toFixed(2)})`;
  const after = (f: number, value: string) => `if(${t.L} >= ${f.toFixed(2)}, ${value}, 0)`;
  const n = (v: number) => v.toFixed(0);

  const rows = [];
  for (let y = 40; y < H; y += 80) rows.push(`M 40 ${y} L ${W} ${y}`);
  const dots = g.path(rows.join(" "), { stroke: "#155a45", width: 10, stroke_dash: [0, 80] });

  // Tracks, hoop and cup.
  const bolts = [
    [apex.x, apex.y - 96],
    [apex.x, apex.y + 96],
    [cup.x - 90, cup.y - 38],
    [cup.x + 90, cup.y - 38],
  ].map(([x, y]) => g.disc(x!, y!, 14, INK));
  const hoop = (sweep: number) =>
    g.path(`M ${n(apex.x)} ${n(apex.y - 96)} A 30 96 0 0 ${sweep} ${n(apex.x)} ${n(apex.y + 96)}`, {
      stroke: PINK,
      width: 16,
    });
  const hoopBack = hoop(1);
  const hoopFront = hoop(0);
  const cupArc = g.path(
    `M ${n(cup.x - 90)} ${n(cup.y - 38)} A 90 90 0 0 0 ${n(cup.x + 90)} ${n(cup.y - 38)}`,
    { stroke: PEACH, width: RAIL },
  );
  const rails = [
    g.path(RUN.railA, { stroke: PAPER, width: RAIL }),
    g.path(RUN.railB, { stroke: MINT, width: RAIL }),
    hoopBack,
    cupArc,
  ];

  // Spring pad.
  const coilLength = 80;
  const dip = after(
    pad.frame,
    `30 * pow(0.88, ${since(pad.frame)}) * cos(0.62 * ${since(pad.frame)})`,
  );
  const zigzag = Array.from(
    { length: 8 },
    (_, i) => `L ${i % 2 ? 28 : -28} ${n((-coilLength * (i + 0.5)) / 8)}`,
  );
  const top = pad.y + r + 13;
  const coil = g.path(`M 0 0 ${zigzag.join(" ")} L 0 ${-coilLength}`, {
    stroke: PAPER,
    width: 8,
    position: [pad.x + 10, top + coilLength],
    scale: expr(`vec2(1, 1 - (${dip}) / ${coilLength})`),
  });
  const plate = g.shape({
    geometry_kind: "rectangle",
    position: expr(`vec2(${n(pad.x - 85)}, ${n(top - 13)} + ${dip})`),
    width: 190,
    height: 26,
    border_radius: 13,
    anchor: [95, 13],
    rotation: -5,
    fill_paint: RED,
  });
  const base = g.rect(pad.x - 50, top + coilLength, 120, 18, INK, { border_radius: 9 });

  // Chimes that the ball brushes along the lower track.
  const [[x1, y1], [x2, y2]] = RUN.chimeRail;
  const bar = g.path(`M ${n(x1)} ${n(y1 - 150)} L ${n(x2)} ${n(y2 - 150)}`, {
    stroke: PAPER,
    width: 8,
  });
  const chimes = RUN.chimes.map(({ x, y, frame }, k) =>
    g.shape({
      geometry_kind: "rectangle",
      position: [x - 11, y - 158],
      width: 22,
      height: 132,
      border_radius: 11,
      anchor: [11, 8],
      rotation: expr(after(frame, `58 * sin(0.42 * ${since(frame)}) * pow(0.95, ${since(frame)})`)),
      fill_paint: CHIME_COLORS[k % CHIME_COLORS.length]!,
    }),
  );

  // Lamps: a socket that is always there, and a lit bulb that pops on as the ball goes by.
  const big = { x: 770, y: 580, frame: cup.frame + 12 };
  const lamps = [
    [250, 110, 56, RUN.first],
    [RUN.loop.x, RUN.loop.y, 72, RUN.loop.frame],
    [apex.x, apex.y - 170, 56, apex.frame],
    [pad.x - 190, pad.y + 60, 56, pad.frame],
    [RUN.turn.x, RUN.turn.y, 72, RUN.turn.frame],
    [big.x, big.y, 190, big.frame],
    ...RUN.chimes.map(({ x, y, frame }) => [x, y - 186, 26, frame]),
  ] as const;
  const wireD = `M ${n(cup.x + 90)} ${n(cup.y - 38)} L ${big.x - 100} ${n(cup.y - 38)} L ${big.x - 100} ${big.y}`;
  const wire = g.path(wireD, { stroke: "#1d6a52", width: 8, stroke_dash: [0, 22] });
  const live = g.path(wireD, {
    stroke: YELLOW,
    width: 8,
    stroke_dash: [0, 22],
    trim_end: expr(t.p(cup.frame, big.frame)),
  });
  const sockets = lamps.map(([x, y, d]) =>
    g.path(circleD(x, y, d / 2 + 5), { fill: "#0b3a2c", stroke: "#1d6a52", width: 5 }),
  );
  const bulbs = lamps.map(([x, y, d, f]) =>
    g.disc(x, y, d, YELLOW, {
      scale: expr(`vec2(1, 1) * max(0.001, spring(${since(f)} / 36, 220, 12))`),
      opacity: expr(after(f, "1")),
    }),
  );
  const lit = g.stack(live, ...bulbs);
  const flash = after(big.frame, `pow(0.94, ${since(big.frame)})`);
  const halo = g.fx("glow", lit, {
    glow_only: true,
    threshold: 0.12,
    radius: expr(`46 + 40 * ${flash}`),
    intensity: expr(`1.2 + 1.8 * ${flash}`),
    edge: "transparent",
  });

  const position = `keyframes(${t.L}, 'linear', ${RUN.keys})`;
  const squash = t.kf(
    [
      [pad.frame - 2, "vec2(1, 1)"],
      [pad.frame, "vec2(1.22, 0.78)"],
      [pad.frame + 4, "vec2(0.93, 1.07)"],
      [pad.frame + 9, "vec2(1, 1)"],
      [cup.frame - 1, "vec2(1, 1)"],
      [cup.frame + 1, "vec2(1.2, 0.8)"],
      [cup.frame + 6, "vec2(0.96, 1.04)"],
      [cup.frame + 12, "vec2(1, 1)"],
    ],
    "in_out_quad",
  );
  const ball = g.shape({
    geometry_kind: "ellipse",
    position: expr(`${position} - vec2(${r}, ${r})`),
    width: 2 * r,
    height: 2 * r,
    anchor: [r, 2 * r],
    scale: expr(squash),
    fill_paint: ORANGE,
  });

  const fixed = g.shadow(g.stack(...rails, base, coil, bar, ...bolts), SHADOW);
  const moving = g.shadow(
    g.fx("motion_blur", g.stack(plate, ball, hoopFront, ...chimes), { samples: 12 }),
    SHADOW,
  );
  return g.stack(g.bg(FOREST), dots, g.stack(wire, ...sockets), fixed, halo, lit, moving);
};
