import { defineComposition, frame, inOutCubic, nodes as n, progress } from "@lumiscia/lumen-shared";
import { bg, disc, stack, type ShapeProps } from "../components/layers.js";
import { CX, CY, FOREST, MINT, ORANGE, YELLOW } from "../theme.js";

const [W, H, GAP, COUNT] = [600, 380, 64, 72];
const RING: ShapeProps = {
  geometry_kind: "ellipse",
  position: [CX + GAP, CY - H / 2],
  width: W,
  height: H,
  anchor: [-GAP, H / 2],
  fill_enabled: false,
  stroke_enabled: true,
};

/** One ellipse fanned into a guilloche rosette. */
export const rosette = defineComposition({
  name: "rosette",
  build: () => {
    const rot = inOutCubic(progress(4, 124)).mul(5).add(progress(110, 230).mul(0.6));
    const turn = frame.mul(0.5).sub(90);
    const fan = n.shape({
      ...RING,
      stroke_paint: MINT,
      stroke_width: 3,
      rotation: turn,
      repeat: { count: COUNT, rotation_offset: rot },
    });
    const lead = n.shape({
      ...RING,
      stroke_paint: YELLOW,
      stroke_width: 8,
      rotation: turn.add(rot.mul(COUNT - 1)),
    });
    return stack(bg(FOREST), fan, lead, disc(CX, CY, 46, ORANGE));
  },
});
