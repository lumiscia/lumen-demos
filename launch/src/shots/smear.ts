import {
  defineComposition,
  expressions as e,
  nodes as n,
  type HexColor,
} from "@lumiscia/lumen-shared";
import { circle, fill, render, type Drawing, type Raster } from "../components/draw.js";
import { bg, crisp, shadowedRaster, stack } from "../components/raster.js";
import { BLACK, CX, CY, FOREST, MINT, ORANGE, WHITE } from "../theme.js";

const [PITCH, D] = [300, 150];
const [COLS, ROWS] = [9, 5];

function scene(): Raster {
  const distance = e.tween(20, 540, 0, 30, "in_out_cubic");
  const angle = e.frame.mul(3.2).sub(20);
  const smeared = (discs: Drawing, color: HexColor): Raster => {
    const mask = stack(bg(BLACK), render(discs));
    return crisp(n.directional_blur({ distance, angle, source: mask }), color, 0.2, 0.25);
  };
  const disc = fill(circle(CX, CY, D), WHITE);
  const cell = e.vec2(e.mod(e.instance, COLS), e.floor(e.instance.div(COLS)));
  const grid = n.instance_2d({
    drawing: disc,
    count: COLS * ROWS,
    position: cell.sub([(COLS - 1) / 2, (ROWS - 1) / 2]).mul(PITCH),
  });
  const chains = stack(smeared(grid, FOREST), smeared(disc, ORANGE));
  return stack(bg(MINT), shadowedRaster(chains, { dx: 6, dy: 9, radius: 10, opacity: 0.25 }));
}

/** Discs smeared along a turning line until they link into chains. */
export const smear = defineComposition({ name: "smear", root: scene() });
