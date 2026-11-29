import { defineComposition, frame, nodes as n } from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, stack, type ShapeProps } from "../components/layers.js";
import { INK, ORANGE, PAPER } from "../theme.js";

const [PITCH, COLS, ROWS] = [60, 32, 18];
const BAR: ShapeProps = {
  geometry_kind: "rectangle",
  width: 50,
  height: 14,
  border_radius: 7,
  anchor: [25, 7],
};

/** One bar, 576 copies, each turned a little more than the last. */
export const twist = defineComposition({
  name: "twist",
  build: () => {
    const rot = frame.mul(0.045).add(0.3);
    const bars = n.shape({
      position: [5, 23],
      fill_paint: PAPER,
      ...BAR,
      repeat: {
        count: COLS * ROWS,
        columns: COLS,
        position_offset: [PITCH, 0],
        row_offset: [0, PITCH],
        rotation_offset: rot,
      },
    });
    const [col, row] = [20, 9];
    const one = n.shape({
      position: [5 + col * PITCH, 23 + row * PITCH],
      fill_paint: INK,
      rotation: rot.mul(row * COLS + col),
      ...BAR,
    });
    return stack(bg(ORANGE), shadow(stack(bars, one), { dx: 3, dy: 5, radius: 5, opacity: 0.25 }));
  },
});
