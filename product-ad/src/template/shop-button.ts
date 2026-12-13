import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { fill, outline, type Raster } from "../components/draw.js";
import { shown } from "../components/motion.js";
import { IDLE_BUTTON, SANS, WHITE } from "../theme.js";
import { CUE } from "../timing.js";
import { BUTTON } from "./layout.js";
import type { AdProps } from "./props.js";

const MIDDLE = BUTTON.y + BUTTON.height / 2;

/** The shop button: grey while the ad plays, then filled with the accent and tapped. */
export function shopButton({ accent }: AdProps): Raster {
  const plate = outline(BUTTON, 10);
  const lit = n.fill_2d({
    geometry: plate,
    paint: accent,
    opacity: e.tween(0, 1, CUE.cta, 8, "out_cubic"),
  });
  const label = n.text_2d({
    content: "Shop now",
    font_family: SANS,
    font_weight: 650,
    font_size: 19,
    position: [BUTTON.x + BUTTON.width / 2, MIDDLE],
    alignment_horizontal: "center",
    alignment_vertical: "middle",
  });
  const chevron = n.text_2d({
    content: "›",
    font_family: SANS,
    font_weight: 500,
    font_size: 26,
    position: [BUTTON.x + BUTTON.width - 30, MIDDLE],
    alignment_vertical: "middle",
  });
  const press = e
    .tween(1, 0.95, CUE.tap, 4, "out_cubic")
    .add(e.tween(0, 0.05, CUE.tap + 4, 10, "out_back"));
  const button = n.merge_2d({
    drawings: [fill(plate, IDLE_BUTTON), lit, fill(label, WHITE), fill(chevron, WHITE)],
    anchor: [BUTTON.x + BUTTON.width / 2, MIDDLE],
    scale: e.vec2(press, press),
  });
  return n.opacity({ opacity: shown(CUE.card + 6, 10), source: n.render_2d({ drawing: button }) });
}
