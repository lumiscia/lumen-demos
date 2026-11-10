import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { beats, square } from "../stage.js";

const COUNT = 8;

/** Shapes ejected from the square, kicked round by each unfolding, then swallowed by the aperture. */
export function ring(composition: Composition) {
  const turn = `max(0, frame - ${beats.eject}) * 0.8 + ${tween(0, 70, beats.flip, 30, "out_cubic")} + ${tween(0, 110, beats.flood, 40, "out_cubic")} + ${tween(0, 90, beats.dive - 10, 30, "in_cubic")}`;
  return Array.from({ length: COUNT }, (_, index) => {
    const size = 52 + (index % 3) * 18;
    const out = beats.eject + index;
    const dive = beats.dive + index * 2.5;
    const reach = `${tween(0, 1, out, 16, "out_back")} * ${tween(1, 0, dive, 14, "in_back")}`;
    const angle = `(${index * 45 + 22.5} + ${turn}) * ${Math.PI / 180}`;
    const centre = `vec2(${square.x} + ${reach} * 340 * cos(${angle}), ${square.y} + ${reach} * 300 * sin(${angle}))`;
    return rectangle(composition, {
      geometry_kind: index % 2 ? "rectangle" : "ellipse",
      width: size,
      height: size,
      anchor: [size / 2, size / 2],
      position: expression(`${centre} - vec2(${size / 2}, ${size / 2})`),
      rotation: expression(`${index * 40} + ${turn} * 2`),
      scale: expression(
        `vec2(1, 1) * ${tween(0.2, 1, out, 12, "out_back")} * ${tween(1, 0.3, dive, 14, "in_cubic")}`,
      ),
      fill_paint: index % 2 ? palette.ink : palette.orange,
      opacity: expression(between(out, dive + 14)),
      motion_blur: 180,
    });
  });
}
