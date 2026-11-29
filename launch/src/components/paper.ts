import { nodes as n, when, type Condition } from "@lumiscia/lumen-shared";
import { H, W } from "../theme.js";
import type { Layer } from "./layers.js";

/** Still paper fibre over `source`, wherever `on` holds. */
export function paperFinish(source: Layer, on: Condition): Layer {
  const mottle = n.fractal_noise({ scale: 520, octaves: 3, seed: 77 });
  const grain = n.fractal_noise({
    width: W / 8,
    height: H,
    scale: 3,
    octaves: 2,
    seed: 5,
    contrast: 1.5,
  });
  const fibre = n.resize({ x: 0, y: 0, width: W, height: H, mode: "stretch", source: grain });
  const mottled = n.merge({
    base: source,
    overlay: mottle,
    blend_mode: "soft_light",
    opacity: when(on, 0.09, 0),
  });
  return n.merge({
    base: mottled,
    overlay: fibre,
    blend_mode: "soft_light",
    opacity: when(on, 0.12, 0),
  });
}
