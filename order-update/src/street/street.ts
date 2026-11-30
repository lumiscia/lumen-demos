import {
  ease,
  frame,
  instance,
  mod,
  nodes as n,
  sin,
  tween,
  vec2,
  type HexColor,
} from "@lumiscia/lumen-sdk";

import { FRAMES, SCROLL, SCROLL_AT, SCROLL_LEN } from "../beats.js";
import { fill, group, ink, outline, type Drawing } from "../components/draw.js";
import { sketch, sketchEach } from "../lib/sketch.js";
import type { Stroke } from "../lib/strokes.js";
import { INK_FAINT, INK_MID, INK_SOFT, KERB_Y, LINE, LINE_FINE, SKY, W } from "../theme.js";
import { buildings, cloud, kerbs, pavement, roadMarks, verge } from "./drawings.js";

const scroll = tween(0, SCROLL, SCROLL_AT, SCROLL_LEN, ease.inOutSine);

interface Band {
  readonly strokes: readonly Stroke[];
  /** The width the drawing repeats over. */
  readonly tile: number;
  /** How fast it passes relative to the road. */
  readonly depth: number;
  readonly paint: HexColor;
  readonly width: number;
  /** Draws a sky halo under the lines and fills closed outlines with sky, hiding what is behind. */
  readonly solid?: boolean;
  readonly seed: number;
}

/**
 * A drawing repeated along the street and scrolled at its depth. The total scroll moves every band
 * a whole number of tiles, so the last frame lines up with the first.
 */
function band(spec: Band, variant: number): Drawing {
  if ((SCROLL * spec.depth) % spec.tile !== 0)
    throw new Error(`band of ${spec.tile} px does not loop at depth ${spec.depth}`);
  const paths = sketchEach(spec.strokes, variant, spec.seed);
  const lines = outline(paths.join(" "));
  const tile = spec.solid
    ? group([
        ink(lines, SKY, spec.width + 14),
        fill(outline(paths.filter((_, i) => spec.strokes[i]?.closed).join(" ")), SKY),
        ink(lines, spec.paint, spec.width),
      ])
    : ink(lines, spec.paint, spec.width);
  const shift = mod(scroll.mul(spec.depth), spec.tile);
  return n.instance_2d({
    drawing: tile,
    count: Math.ceil(W / spec.tile) + 2,
    position: vec2(instance.sub(1).mul(spec.tile).sub(shift), 0),
  });
}

/** Two clouds that bob in place over the loop. */
function clouds(variant: number): Drawing {
  const drifting = (x: number, y: number, seed: number, phase: number, by: number) =>
    ink(
      outline(sketch([cloud(x, y)], variant, seed), {
        position: vec2(sin(frame.mul((Math.PI * 2) / FRAMES).add(phase)).mul(by), 0),
      }),
      INK_SOFT,
      LINE_FINE,
    );
  return group([drifting(300, KERB_Y - 400, 40, 0, 18), drifting(1000, KERB_Y - 420, 41, 2, 14)]);
}

/** The street behind the courier, back to front. */
export function street(variant: number): Drawing {
  return group([
    clouds(variant),
    band(
      {
        strokes: buildings(),
        tile: 1080,
        depth: 0.5,
        paint: INK_FAINT,
        width: LINE_FINE,
        seed: 10,
      },
      variant,
    ),
    band(
      {
        strokes: pavement(),
        tile: 1080,
        depth: 1,
        paint: INK_SOFT,
        width: LINE,
        solid: true,
        seed: 20,
      },
      variant,
    ),
    ink(outline(sketch(kerbs(W), variant, 50)), INK_MID, LINE),
    band(
      { strokes: roadMarks(), tile: 864, depth: 1.2, paint: INK_FAINT, width: LINE, seed: 30 },
      variant,
    ),
  ]);
}

/** Grass along the front kerb, passing fastest, drawn in front of the courier. */
export const verges = (variant: number): Drawing =>
  band(
    { strokes: verge(), tile: 1080, depth: 1.5, paint: INK_MID, width: LINE_FINE, seed: 60 },
    variant,
  );
