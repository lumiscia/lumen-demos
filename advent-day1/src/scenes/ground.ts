import { ease, frame, hex, nodes as n, sin, cos, tween, vec2, when } from "@lumiscia/lumen-sdk";

import { render, type Raster } from "../lib/draw.js";
import { spread } from "../layout.js";
import { H, INK, ULTRAMARINE, W, WHITE } from "../theme.js";
import { BUILD, SHELF } from "../timing.js";

/** Ink for the problem, ultramarine while the crates are counted, and ink again for the box. */
function ground(): Raster {
  const paint = when(
    frame.lt(BUILD.ground),
    tween(hex(INK), hex(ULTRAMARINE), SHELF.first - 6, 24, ease.inOutSine),
    tween(hex(ULTRAMARINE), hex(INK), BUILD.ground, 24, ease.inOutSine),
  );
  return n.background({ paint });
}

const MOTES = 42;

/** Dust hanging in the shed's air, each mote drifting on its own slow loop. */
function dust(): Raster {
  const motes = Array.from({ length: MOTES }, (_, i) => {
    const size = 3 + spread(i, 1) * 5;
    const speed = 0.012 + spread(i, 2) * 0.02;
    const phase = spread(i, 3) * 6.28;
    const x = frame.mul(speed).add(phase);
    return n.fill_2d({
      geometry: n.shape_2d({
        geometry_kind: "ellipse",
        width: size,
        height: size,
        position: vec2(
          sin(x)
            .mul(26)
            .add(spread(i, 4) * W),
          cos(x.mul(0.8))
            .mul(18)
            .add(spread(i, 5) * H),
        ),
      }),
      paint: WHITE,
      opacity: 0.06 + spread(i, 6) * 0.16,
    });
  });
  return render(...motes);
}

export const backdrop = (): Raster[] => [ground(), dust()];
