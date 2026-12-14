import { expressions as e, nodes as n, type HexColor } from "@lumiscia/lumen-shared";
import { evenly, pickColor } from "../lib/pick.js";
import { H, W, WHITE } from "../theme.js";
import { circle, fill, type Drawing } from "./draw.js";

export interface ConfettiOptions {
  readonly seed: number;
  readonly count: number;
  readonly colors: readonly HexColor[];
  /** The smallest and largest dot diameters. */
  readonly sizes?: readonly [min: number, max: number];
}

const MARGIN = 30;
const BASE = 20;

/** Small drifting dots that keep a sparse frame from feeling empty. */
export function confetti({ seed, count, colors, sizes = [10, 26] }: ConfettiOptions): Drawing {
  const [min, max] = sizes;
  const t = e.frame.mul(0.03);
  const scattered = e
    .vec2(
      e.random(seed, e.instance).mul(W - 2 * MARGIN),
      e.random(seed + 1, e.instance).mul(H - 2 * MARGIN),
    )
    .add([MARGIN, MARGIN]);
  const drift = e
    .vec2(e.noise(e.instance.add(seed), t), e.noise(e.instance.add(seed + 500), t))
    .mul(14);
  const size = e
    .random(seed + 2, e.instance)
    .mul((max - min) / BASE)
    .add(min / BASE);
  return n.instance_2d({
    drawing: fill(circle(0, 0, BASE), WHITE),
    count,
    position: scattered.add(drift),
    scale: e.vec2(size, size),
    tint: pickColor(e.random(seed + 3, e.instance), evenly(colors)),
  });
}
