import { frame } from "@lumiscia/lumen-shared";
import { defocus } from "../components/blur.js";
import { place } from "../components/camera.js";
import { ground } from "../components/ground.js";
import type { Layer } from "../components/sheet.js";
import { GAP, numeralWidth, NUMERAL_SIZE } from "../lib/chart.js";
import { FOCUS, ramp } from "../timing.js";
import { scene, type Setting } from "./scene.js";

/** How far the rays fall out of focus behind the number at the end. */
const DEPTH = 9;

/** The leader, in cherry: sun rays turning slowly out of its number, then falling out of focus behind it. */
export function lead(setting: Setting): Layer {
  const { palette, camera, chart } = setting;
  const { leader } = chart;
  const centre = place(
    camera,
    leader.length + GAP + numeralWidth(leader.fps) / 2,
    leader.y - 0.1 * NUMERAL_SIZE,
  );
  const rays = ground({
    ground: palette.ground,
    deep: palette.deep,
    kind: "rays",
    camera,
    follow: 1,
    count: 30,
    centre,
    strength: 0.62,
    phase: frame.mul(-0.0022),
  });
  return scene(setting, defocus(rays, ramp(FOCUS).mul(DEPTH), FOCUS.start));
}
