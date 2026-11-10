import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { rectangle } from "../../src/shared/graph/scene.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { beats, half, square } from "../stage.js";

/** The square at rest; it opens into the aperture and is rebuilt at the end. */
export function hero(composition: Composition) {
  const shrink = `(${tween(1, 0, beats.aperture, 12, "in_back")} + ${tween(0, 1, beats.rest - 1, 1, "linear")})`;
  const squash = `${tween(0, 0.14, 2, 4, "out_quad")} * ${tween(1, 0, 6, 10, "out_back")}`;
  return rectangle(composition, {
    width: square.size,
    height: square.size,
    position: [square.x - half, square.y - half],
    anchor: [half, half],
    scale: expression(`vec2((1 + ${squash}) * ${shrink}, (1 - ${squash}) * ${shrink})`),
    rotation: expression(tween(0, 90, beats.end - 22, 18, "in_out_back")),
    fill_paint: palette.orange,
    opacity: expression(
      `${between(0, beats.aperture + 12)} + ${between(beats.rest, beats.end + 1)}`,
    ),
    motion_blur: 180,
  });
}

/** A hole opens where the square was; the ring falls through, then the hole takes the frame. */
export function aperture(composition: Composition) {
  const diving = Array.from(
    { length: 8 },
    (_, index) =>
      tween(0, 18, beats.dive + index * 2.5 + 12, 6, "out_quad") +
      ` * ${tween(1, 0, beats.dive + index * 2.5 + 18, 8)}`,
  );
  const size = `(${tween(0, 340, beats.aperture + 2, 16, "out_back")} + ${diving.join(" + ")} + ${tween(0, 2400, beats.open, 20, "in_out_cubic")})`;
  return rectangle(composition, {
    geometry_kind: "ellipse",
    width: expression(size),
    height: expression(size),
    position: expression(`vec2(${square.x} - ${size} / 2, ${square.y} - ${size} / 2)`),
    fill_paint: palette.paper,
    opacity: expression(between(beats.aperture, beats.end + 1)),
    motion_blur: 180,
  });
}

/** Eight slivers burst out of the open frame and lock back together as the square. */
export function rebuild(composition: Composition) {
  return Array.from({ length: 8 }, (_, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const slot = { x: square.x - half + column * half, y: square.y - half + row * (half / 2) };
    const angle = ((index * 45 + 22.5) * Math.PI) / 180;
    const far = {
      x: square.x + Math.cos(angle) * 420 - half / 2,
      y: square.y + Math.sin(angle) * 330 - half / 4,
    };
    const start = beats.scatter + index;
    const burst = tween(0, 1, start, 10, "out_expo");
    const lock = tween(0, 1, start + 12, 18, "in_out_back");
    const x = `${square.x - half / 2} + ${burst} * ${far.x - (square.x - half / 2)} + ${lock} * ${slot.x - far.x}`;
    const y = `${square.y - half / 4} + ${burst} * ${far.y - (square.y - half / 4)} + ${lock} * ${slot.y - far.y}`;
    return rectangle(composition, {
      width: half,
      height: half / 2,
      anchor: [half / 2, half / 4],
      position: expression(`vec2(${x}, ${y})`),
      rotation: expression(
        `${tween(0, index % 2 ? 140 : -140, start, 10, "out_cubic")} * (1 - ${lock})`,
      ),
      fill_paint: palette.orange,
      opacity: expression(between(start, beats.rest)),
      motion_blur: 180,
    });
  });
}
