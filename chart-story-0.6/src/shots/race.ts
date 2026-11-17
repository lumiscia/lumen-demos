import { time } from "@lumiscia/lumen-shared";
import { ground } from "../components/ground.js";
import type { Layer } from "../components/sheet.js";
import { scene, type Setting } from "./scene.js";

/** The race, in mint: a halftone field drifting under the bars as they slide out. */
export function race(setting: Setting): Layer {
  const { palette, camera } = setting;
  return scene(
    setting,
    ground({
      ground: palette.ground,
      deep: palette.deep,
      kind: "dots",
      camera,
      follow: 0.5,
      cell: 30,
      turn: (11 * Math.PI) / 180,
      strength: 1,
      phase: time.mul(0.7),
    }),
  );
}
