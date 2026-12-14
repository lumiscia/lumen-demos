import { nodes as n, type Expr, type HexColor } from "@lumiscia/lumen-shared";

import { morph, smoothNumber, smoothPoint } from "../lib/tracks.js";
import type { Pt } from "../lib/vec.js";
import { INK, SHADOW } from "../theme.js";
import type { Drawing, Geometry } from "./nodes.js";

/** One drawn shape of a figure, in figure units: filled, outlined, or both. */
export interface Part {
  readonly d: string;
  readonly fill?: HexColor;
  /** Outline width in screen pixels, whatever the figure's scale. */
  readonly line?: number;
  /** The outline's colour, ink unless set. */
  readonly lineColor?: HexColor;
}

/** Where a figure stands on the canvas, how large, and how it is drawn, at one frame. */
export interface Placement {
  /** The canvas point under the figure's feet, its origin. */
  readonly at: Pt;
  readonly scale: number;
  readonly parts: readonly Part[];
}

export interface Actor {
  readonly from: number;
  readonly to: number;
  readonly place: (f: number) => Placement;
  /** Faces left instead of right. */
  readonly faceLeft?: boolean;
  /** The contact shadow's width and its offset along the ground, in figure units. */
  readonly shadow: { readonly width: number; readonly dx?: number };
}

/** Poses are drawn every other frame and morph between, as hand animation is held on twos. */
const STEP = 2;

/**
 * A figure sampled from its pose function and drawn over a soft contact shadow. Every frame must
 * give the same parts in the same order, with the same path commands, so the shapes morph.
 */
export function actor({ from, to, place, faceLeft = false, shadow }: Actor): Drawing {
  const times: number[] = [];
  for (let f = from; f < to; f += STEP) times.push(f);
  times.push(to);
  const frames = times.map(place);
  const facing = faceLeft ? -1 : 1;
  const lineScale = smoothNumber(
    times,
    frames.map((p) => 1 / p.scale),
  );
  const width = (line: number): number | Expr<number> =>
    typeof lineScale === "number" ? line * lineScale : lineScale.mul(line);

  // Parts that trace the same outline at every frame, such as a fill and its outline, share one path.
  const outlines = new Map<string, Geometry>();
  const outline = (samples: readonly string[]): Geometry => {
    const id = samples.join("|");
    let geometry = outlines.get(id);
    if (!geometry) {
      geometry = n.path_2d({ data: morph(times, samples) });
      outlines.set(id, geometry);
    }
    return geometry;
  };

  const drawn = frames[0]!.parts.flatMap((part, i): Drawing[] => {
    const geometry = outline(frames.map((p) => p.parts[i]!.d));
    const layers: Drawing[] = [];
    if (part.fill) layers.push(n.fill_2d({ geometry, paint: part.fill }));
    if (part.line) {
      layers.push(n.stroke_2d({ geometry, paint: part.lineColor ?? INK, width: width(part.line) }));
    }
    return layers;
  });

  const w = shadow.width;
  const contact = n.fill_2d({
    geometry: n.shape_2d({
      geometry_kind: "ellipse",
      position: [(shadow.dx ?? 0) - w / 2, 4 - w * 0.1],
      width: w,
      height: w * 0.2,
    }),
    paint: SHADOW,
    feather: w * 0.14,
    opacity: 0.62,
  });

  return n.merge_2d({
    drawings: [contact, ...drawn],
    position: smoothPoint(
      times,
      frames.map((p) => p.at),
    ),
    scale: smoothPoint(
      times,
      frames.map((p): Pt => [p.scale * facing, p.scale]),
    ),
  });
}
