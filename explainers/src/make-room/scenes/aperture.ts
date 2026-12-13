import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { ellipse, rect, type Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { beats, half, square } from "../timing.js";

/** The square at rest; it opens into the aperture and is rebuilt at the end. */
export function hero(): Drawing {
  const shrink = e
    .tween(1, 0, beats.aperture, 12, "in_back")
    .add(e.tween(0, 1, beats.rest - 1, 1, "linear"));
  const squash = e.tween(0, 0.14, 2, 4, "out_quad").mul(e.tween(1, 0, 6, 10, "out_back"));
  return rect(
    {
      width: square.size,
      height: square.size,
      position: [square.x - half, square.y - half],
      anchor: [half, half],
      scale: e.vec2(squash.add(1).mul(shrink), squash.oneMinus().mul(shrink)),
      rotation: e.tween(0, 90, beats.end - 22, 18, "in_out_back"),
    },
    {
      fill: palette.orange,
      opacity: between(0, beats.aperture + 12).add(between(beats.rest, beats.end + 1)),
    },
  );
}

/** A hole opens where the square was; the ring falls through, then the hole takes the frame. */
export function aperture(): Drawing {
  const dips = Array.from({ length: 8 }, (_, index) => {
    const start = beats.dive + index * 2.5 + 12;
    return e.tween(0, 18, start, 6, "out_quad").mul(e.tween(1, 0, start + 6, 8, "out_cubic"));
  });
  const size = dips
    .reduce((total, dip) => total.add(dip), e.tween(0, 340, beats.aperture + 2, 16, "out_back"))
    .add(e.tween(0, 2400, beats.open, 20, "in_out_cubic"));
  const corner = size.div(-2);
  return ellipse(
    { width: size, height: size, position: e.vec2(corner.add(square.x), corner.add(square.y)) },
    { fill: palette.paper, opacity: between(beats.aperture, beats.end + 1) },
  );
}

/** Eight slivers burst out of the open frame and lock back together as the square. */
export function rebuild(): Drawing[] {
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
    const burst = e.tween(0, 1, start, 10, "out_expo");
    const lock = e.tween(0, 1, start + 12, 18, "in_out_back");
    const axis = (key: "x" | "y") =>
      burst
        .mul(far[key] - centre[key])
        .add(lock.mul(slot[key] - far[key]))
        .add(centre[key]);
    return rect(
      {
        width: half,
        height: half / 2,
        anchor: [half / 2, half / 4],
        position: e.vec2(axis("x"), axis("y")),
        rotation: e.tween(0, index % 2 ? 140 : -140, start, 10, "out_cubic").mul(lock.oneMinus()),
      },
      { fill: palette.orange, opacity: between(start, beats.rest) },
    );
  });
}
