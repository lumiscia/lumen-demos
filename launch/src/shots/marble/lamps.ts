import { max, nodes as n, pow, progress, spring, vec2 } from "@lumiscia/lumen-shared";
import { disc, path, stack, type Layer } from "../../components/layers.js";
import { circleD, fixed } from "../../lib/geometry.js";
import { RUN } from "../../lib/marble/run.js";
import { YELLOW } from "../../theme.js";
import { after, since } from "./beats.js";

export interface Lamps {
  /** The sockets and the wire to the big lamp, always there. */
  readonly sockets: Layer;
  /** The bulbs and the live wire, as they come on. */
  readonly lit: Layer;
  readonly halo: Layer;
}

/** A lamp at every piece the ball passes, and a big one the cup switches on. */
export function lamps(): Lamps {
  const { pad, apex, cup } = RUN;
  const big = { x: 770, y: 580, frame: cup.frame + 12 };
  const spots = [
    [250, 110, 56, RUN.first],
    [RUN.loop.x, RUN.loop.y, 72, RUN.loop.frame],
    [apex.x, apex.y - 170, 56, apex.frame],
    [pad.x - 190, pad.y + 60, 56, pad.frame],
    [RUN.turn.x, RUN.turn.y, 72, RUN.turn.frame],
    [big.x, big.y, 190, big.frame],
    ...RUN.chimes.map(({ x, y, frame }) => [x, y - 186, 26, frame] as const),
  ] as const;

  const wireD = `M ${fixed(cup.x + 90)} ${fixed(cup.y - 38)} L ${big.x - 100} ${fixed(cup.y - 38)} L ${big.x - 100} ${big.y}`;
  const wire = path(wireD, { stroke: "#1d6a52", width: 8, stroke_dash: [0, 22] });
  const live = path(wireD, {
    stroke: YELLOW,
    width: 8,
    stroke_dash: [0, 22],
    trim_end: progress(cup.frame, big.frame),
  });
  const sockets = spots.map(([x, y, d]) =>
    path(circleD(x, y, d / 2 + 5), { fill: "#0b3a2c", stroke: "#1d6a52", width: 5 }),
  );
  const bulbs = spots.map(([x, y, d, f]) =>
    disc(x, y, d, YELLOW, {
      scale: vec2(1, 1).mul(max(0.001, spring(since(f).div(36), 220, 12))),
      opacity: after(f, 1),
    }),
  );
  const lit = stack(live, ...bulbs);
  const flash = after(big.frame, pow(0.94, since(big.frame)));
  const halo = n.glow({
    glow_only: true,
    threshold: 0.12,
    radius: flash.mul(40).add(46),
    intensity: flash.mul(1.8).add(1.2),
    edge: "transparent",
    source: lit,
  });
  return { sockets: stack(wire, ...sockets), lit, halo };
}
