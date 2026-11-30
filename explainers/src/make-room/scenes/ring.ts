import { cos, ease, frame, max, sin, tween, vec2 } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { ellipse, rect, type Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { beats, square } from "../timing.js";

const count = 8;

/** Shapes ejected from the square, kicked round by each unfolding, then swallowed by the aperture. */
export function ring(): Drawing[] {
  const drift = max(0, frame.sub(beats.eject))
    .mul(0.8)
    .add(tween(0, 70, beats.flip, 30, ease.outCubic))
    .add(tween(0, 110, beats.flood, 40, ease.outCubic));
  const plunge = tween(0, 90, beats.dive - 10, 30, ease.inCubic);
  const turn = drift.add(plunge);
  return Array.from({ length: count }, (_, index) => {
    const size = 52 + (index % 3) * 18;
    const out = beats.eject + index;
    const dive = beats.dive + index * 2.5;
    const reach = tween(0, 1, out, 16, ease.outBack).mul(tween(1, 0, dive, 14, ease.inBack));
    const angle = turn.add(index * 45 + 22.5).mul(Math.PI / 180);
    const scale = tween(0.2, 1, out, 12, ease.outBack).mul(tween(1, 0.3, dive, 14, ease.inCubic));
    const boxed = index % 2 === 1;
    const outline = {
      width: size,
      height: size,
      anchor: [size / 2, size / 2] as [number, number],
      position: vec2(
        reach
          .mul(340)
          .mul(cos(angle))
          .add(square.x - size / 2),
        reach
          .mul(300)
          .mul(sin(angle))
          .add(square.y - size / 2),
      ),
      // Each shape spins with the ring, and twice as hard as the ring plunges.
      rotation: drift.add(plunge.mul(2)).add(index * 40),
      scale: vec2(scale, scale),
    };
    const ink = {
      fill: boxed ? palette.ink : palette.orange,
      opacity: between(out, dive + 14),
    };
    return boxed ? rect(outline, ink) : ellipse(outline, ink);
  });
}
