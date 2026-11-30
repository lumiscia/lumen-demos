import {
  defineComposition,
  floor,
  frame,
  instance,
  mod,
  nodes as n,
  vec2,
} from "@lumiscia/lumen-sdk";
import { fill, group, rect, render, shadowed } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { INK, ORANGE, PAPER } from "../theme.js";

const [PITCH, COLS, ROWS] = [60, 32, 18];
const [BAR_W, BAR_H] = [50, 14];
/** The bar picked out in ink. */
const [ONE_COL, ONE_ROW] = [20, 9];

/** One bar, 576 copies, each turned a little more than the last. */
export const twist = defineComposition({
  name: "twist",
  build: () => {
    const step = frame.mul(0.045).add(0.3);
    const bar = rect(5, 23, BAR_W, BAR_H, { border_radius: BAR_H / 2 });
    const pivot = [5 + BAR_W / 2, 23 + BAR_H / 2] as const;
    const bars = n.instance_2d({
      drawing: fill(bar, PAPER),
      count: COLS * ROWS,
      position: vec2(mod(instance, COLS), floor(instance.div(COLS))).mul(PITCH),
      anchor: pivot,
      rotation: step.mul(instance),
    });
    const one = n.merge_2d({
      drawings: [fill(bar, INK)],
      position: [ONE_COL * PITCH, ONE_ROW * PITCH],
      anchor: pivot,
      rotation: step.mul(ONE_ROW * COLS + ONE_COL),
    });
    return stack(
      bg(ORANGE),
      render(shadowed(group(bars, one), { dx: 3, dy: 5, radius: 5, opacity: 0.25 })),
    );
  },
});
