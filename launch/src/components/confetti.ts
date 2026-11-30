import {
  frame,
  instance,
  nodes as n,
  noise,
  random,
  vec2,
  type HexColor,
} from "@lumiscia/lumen-sdk";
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
  const t = frame.mul(0.03);
  const scattered = vec2(
    random(seed, instance).mul(W - 2 * MARGIN),
    random(seed + 1, instance).mul(H - 2 * MARGIN),
  ).add([MARGIN, MARGIN]);
  const drift = vec2(noise(instance.add(seed), t), noise(instance.add(seed + 500), t)).mul(14);
  const size = random(seed + 2, instance)
    .mul((max - min) / BASE)
    .add(min / BASE);
  return n.instance_2d({
    drawing: fill(circle(0, 0, BASE), WHITE),
    count,
    position: scattered.add(drift),
    scale: vec2(size, size),
    tint: pickColor(random(seed + 3, instance), evenly(colors)),
  });
}
