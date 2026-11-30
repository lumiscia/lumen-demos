import { frame, nodes as n, noise, vec2 } from "@lumiscia/lumen-shared";
import { fixed } from "../lib/geometry.js";
import { seeded } from "../lib/random.js";
import { H, W, type Hex } from "../theme.js";
import { stack, type Layer } from "./layers.js";

export interface ConfettiOptions {
  readonly seed: number;
  readonly count: number;
  readonly colors: readonly Hex[];
  readonly sizes?: readonly number[];
}

/** Small drifting dots that keep a sparse frame from feeling empty. */
export function confetti({
  seed,
  count,
  colors,
  sizes = [10, 14, 18, 26],
}: ConfettiOptions): Layer {
  const rnd = seeded(seed);
  const t = frame.mul(0.03);
  const dots = Array.from({ length: count }, (_, i) => {
    const x = rnd.uniform(30, W - 30);
    const y = rnd.uniform(30, H - 30);
    const d = rnd.choice(sizes);
    const drift = vec2(noise(seed + i, t).mul(14), noise(seed + i + 500, t).mul(14));
    return n.shape({
      geometry_kind: "ellipse",
      position: vec2(fixed(x - d / 2), fixed(y - d / 2)).add(drift),
      width: d,
      height: d,
      fill_paint: rnd.choice(colors),
    });
  });
  return stack(...dots);
}
