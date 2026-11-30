import { max, nodes as n, pow, progress, spring, vec2 } from "@lumiscia/lumen-sdk";
import {
  circle,
  fill,
  group,
  outline,
  render,
  stroke,
  type Drawing,
  type Raster,
} from "../../components/draw.js";
import { RUN } from "../../lib/marble/run.js";
import { YELLOW } from "../../theme.js";
import { after, since } from "./beats.js";

const SOCKET = "#0b3a2c";
const WIRE = "#1d6a52";

export interface Lamps {
  /** The sockets and the wire to the big lamp, always there. */
  readonly sockets: Drawing;
  /** The bulbs and the live wire, as they come on. */
  readonly lit: Raster;
  /** The glow of everything lit. */
  readonly halo: Raster;
}

/** A lamp, its diameter and the frame it comes on. */
type Lamp = readonly [x: number, y: number, d: number, on: number];

/** A lamp at every piece the ball passes, and a big one the cup switches on. */
export function lamps(): Lamps {
  const { pad, apex, cup, loop, turn } = RUN;
  const big = { x: 770, y: 580, frame: cup.frame + 12 };
  const spots: readonly Lamp[] = [
    [250, 110, 56, RUN.first],
    [loop.x, loop.y, 72, loop.frame],
    [apex.x, apex.y - 170, 56, apex.frame],
    [pad.x - 190, pad.y + 60, 56, pad.frame],
    [turn.x, turn.y, 72, turn.frame],
    [big.x, big.y, 190, big.frame],
    ...RUN.chimes.map(({ x, y, frame }): Lamp => [x, y - 186, 26, frame]),
  ];

  const wire = outline(
    `M ${cup.x + 90} ${cup.y - 38} L ${big.x - 100} ${cup.y - 38} L ${big.x - 100} ${big.y}`,
  );
  const dotted = { dash: [0, 22] };
  const sockets = spots.map(([x, y, d]) => {
    const socket = circle(x, y, d + 10);
    return group(fill(socket, SOCKET), stroke(socket, WIRE, 5));
  });
  const bulbs = spots.map(([x, y, d, on]) => {
    const pop = max(0.001, spring(since(on).div(36), 220, 12));
    return fill(circle(x, y, d, { scale: vec2(pop, pop) }), YELLOW, { opacity: after(on, 1) });
  });
  const lit = render(
    stroke(wire, YELLOW, 8, { ...dotted, trim_end: progress(cup.frame, big.frame) }),
    ...bulbs,
  );
  const flash = after(big.frame, pow(0.94, since(big.frame)));
  const halo = n.glow({
    glow_only: true,
    threshold: 0.12,
    radius: flash.mul(40).add(46),
    intensity: flash.mul(1.8).add(1.2),
    edge: "transparent",
    source: lit,
  });
  return { sockets: group(stroke(wire, WIRE, 8, dotted), ...sockets), lit, halo };
}
