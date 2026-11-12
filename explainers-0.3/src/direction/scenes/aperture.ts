import { ease, tween, vec2 } from "@lumiscia/lumen-shared";
import { rect } from "../../components/primitives.js";
import { between } from "../../lib/clock.js";
import { palette } from "../../theme.js";
import { beats, half, square } from "../timing.js";

/** The square at rest; it opens into the aperture and is rebuilt at the end. */
export function hero() {
  const shrink = tween(1, 0, beats.aperture, 12, ease.inBack).add(
    tween(0, 1, beats.rest - 1, 1, ease.linear),
  );
  const squash = tween(0, 0.14, 2, 4, ease.outQuad).mul(tween(1, 0, 6, 10, ease.outBack));
  return rect({
    width: square.size,
    height: square.size,
    position: [square.x - half, square.y - half],
    anchor: [half, half],
    scale: vec2(squash.add(1).mul(shrink), squash.oneMinus().mul(shrink)),
    rotation: tween(0, 90, beats.end - 22, 18, ease.inOutBack),
    fill_paint: palette.orange,
    opacity: between(0, beats.aperture + 12).add(between(beats.rest, beats.end + 1)),
    motion_blur: 180,
  });
}

/** A hole opens where the square was; the ring falls through, then the hole takes the frame. */
export function aperture() {
  const diving = Array.from({ length: 8 }, (_, index) => {
    const start = beats.dive + index * 2.5 + 12;
    return tween(0, 18, start, 6, ease.outQuad).mul(tween(1, 0, start + 6, 8, ease.outCubic));
  });
  const size = diving
    .reduce((total, dip) => total.add(dip), tween(0, 340, beats.aperture + 2, 16, ease.outBack))
    .add(tween(0, 2400, beats.open, 20, ease.inOutCubic));
  const corner = size.div(-2);
  return rect({
    geometry_kind: "ellipse",
    width: size,
    height: size,
    position: vec2(corner.add(square.x), corner.add(square.y)),
    fill_paint: palette.paper,
    opacity: between(beats.aperture, beats.end + 1),
    motion_blur: 180,
  });
}

/** Eight slivers burst out of the open frame and lock back together as the square. */
export function rebuild() {
  const centre = { x: square.x - half / 2, y: square.y - half / 4 };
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
    const burst = tween(0, 1, start, 10, ease.outExpo);
    const lock = tween(0, 1, start + 12, 18, ease.inOutBack);
    const axis = (key: "x" | "y") =>
      burst
        .mul(far[key] - centre[key])
        .add(lock.mul(slot[key] - far[key]))
        .add(centre[key]);
    return rect({
      width: half,
      height: half / 2,
      anchor: [half / 2, half / 4],
      position: vec2(axis("x"), axis("y")),
      rotation: tween(0, index % 2 ? 140 : -140, start, 10, ease.outCubic).mul(lock.oneMinus()),
      fill_paint: palette.orange,
      opacity: between(start, beats.rest),
      motion_blur: 180,
    });
  });
}
