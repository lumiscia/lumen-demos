import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { ellipse, rect, type Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { beats, square } from "../timing.js";

const count = 8;

/** Shapes ejected from the square, kicked round by each unfolding, then swallowed by the aperture. */
export function ring(): Drawing[] {
  const drift = e
    .max(0, e.frame.sub(beats.eject))
    .mul(0.8)
    .add(e.tween(0, 70, beats.flip, 30, "out_cubic"))
    .add(e.tween(0, 110, beats.flood, 40, "out_cubic"));
  const plunge = e.tween(0, 90, beats.dive - 10, 30, "in_cubic");
  const turn = drift.add(plunge);
  return Array.from({ length: count }, (_, index) => {
    const size = 52 + (index % 3) * 18;
    const out = beats.eject + index;
    const dive = beats.dive + index * 2.5;
    const reach = e.tween(0, 1, out, 16, "out_back").mul(e.tween(1, 0, dive, 14, "in_back"));
    const angle = turn.add(index * 45 + 22.5).mul(Math.PI / 180);
    const scale = e.tween(0.2, 1, out, 12, "out_back").mul(e.tween(1, 0.3, dive, 14, "in_cubic"));
    const boxed = index % 2 === 1;
    const outline = {
      width: size,
      height: size,
      anchor: [size / 2, size / 2] as [number, number],
      position: e.vec2(
        reach
          .mul(340)
          .mul(e.cos(angle))
          .add(square.x - size / 2),
        reach
          .mul(300)
          .mul(e.sin(angle))
          .add(square.y - size / 2),
      ),
      // Each shape spins with the ring, and twice as hard as the ring plunges.
      rotation: drift.add(plunge.mul(2)).add(index * 40),
      scale: e.vec2(scale, scale),
    };
    const ink = {
      fill: boxed ? palette.ink : palette.orange,
      opacity: between(out, dive + 14),
    };
    return boxed ? rect(outline, ink) : ellipse(outline, ink);
  });
}
