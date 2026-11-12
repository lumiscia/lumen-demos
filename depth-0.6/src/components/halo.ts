import { nodes as n } from "@lumiscia/lumen-shared";
import { H, W, WHITE } from "../theme.js";

/** A dashed ring on a transparent canvas, for an image plane to carry through depth. */
export const halo = (radius = 480, dash: readonly number[] = [90, 40, 4, 40]) =>
  n.path({
    data: `M ${-radius} 0 A ${radius} ${radius} 0 1 1 ${radius} 0 A ${radius} ${radius} 0 1 1 ${-radius} 0 Z`,
    position: [W / 2, H / 2],
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: WHITE,
    stroke_width: 7,
    stroke_dash: dash,
  });
