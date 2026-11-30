import { nodes as n } from "@lumiscia/lumen-sdk";
import type { NodeProps, NodeValue, Num } from "@lumiscia/lumen-sdk";
import { canvas } from "../theme.js";

export type Drawing = NodeValue<"drawing">;
export type Raster = NodeValue<"raster">;
/** One entry of a film's paint order: vector drawings and rasters such as `text` nodes. */
export type Layer = Drawing | Raster;

type Geometry = NodeValue<"geometry">;
type Paint = NonNullable<NodeProps<"fill_2d">["paint"]>;
type Outline = Omit<NodeProps<"shape_2d">, "geometry_kind">;

/** How an outline is painted: a fill, a stroke, or both, faded together by `opacity`. */
export interface Ink {
  readonly fill?: Paint;
  readonly stroke?: Paint;
  readonly width?: Num;
  readonly opacity?: Num;
  /** Lengths a path's stroke alternately draws and skips. */
  readonly dash?: NonNullable<NodeProps<"stroke_2d">["dash"]>;
  /** Visible stretch of a path's stroke, from 0 to 1 along each contour. */
  readonly trim?: { readonly start?: Num; readonly end?: Num };
}

export function paint(geometry: Geometry, ink: Ink): Drawing {
  const opacity = ink.opacity ?? 1;
  const fill = ink.fill === undefined ? [] : [n.fill_2d({ geometry, paint: ink.fill, opacity })];
  const stroke =
    ink.stroke === undefined
      ? []
      : [
          n.stroke_2d({
            geometry,
            paint: ink.stroke,
            width: ink.width ?? 1,
            opacity,
            trim_start: ink.trim?.start ?? 0,
            trim_end: ink.trim?.end ?? 1,
            ...(ink.dash === undefined ? {} : { dash: ink.dash }),
          }),
        ];
  const [only, ...rest] = [...fill, ...stroke];
  if (!only) throw new Error("Ink needs a fill or a stroke.");
  return rest.length === 0 ? only : n.merge_2d({ drawings: [only, ...rest] });
}

export function rect(outline: Outline, ink: Ink): Drawing {
  return paint(n.shape_2d(outline), ink);
}

export function ellipse(outline: Outline, ink: Ink): Drawing {
  return paint(n.shape_2d({ ...outline, geometry_kind: "ellipse" }), ink);
}

export function path(outline: NodeProps<"path_2d">, ink: Ink): Drawing {
  return paint(n.path_2d(outline), ink);
}

/** A line of type drawn as outlines, so it joins the drawing pass around it. */
export function typeset(props: NodeProps<"text_2d">, ink: Ink): Drawing {
  return paint(n.text_2d(props), ink);
}

/** A full-canvas sheet of `color`. */
export function backdrop(color: Paint): Drawing {
  return rect({ width: canvas.width, height: canvas.height }, { fill: color });
}

const drawingKinds: ReadonlySet<string> = new Set([
  "fill_2d",
  "stroke_2d",
  "merge_2d",
  "instance_2d",
  "shadow_2d",
]);

function isDrawing(layer: Layer): layer is Drawing {
  return drawingKinds.has(layer.type);
}

/**
 * Composites layers in paint order. Each run of consecutive drawings rasterizes in one
 * `render_2d` pass, so keeping drawings together keeps the pass count low.
 */
export function compose(layers: readonly Layer[]): Raster {
  const rasters: Raster[] = [];
  let run: Drawing[] = [];
  const flush = () => {
    const [only, ...rest] = run;
    if (only) {
      const drawing = rest.length === 0 ? only : n.merge_2d({ drawings: run });
      rasters.push(n.render_2d({ drawing }));
    }
    run = [];
  };
  for (const layer of layers) {
    if (isDrawing(layer)) {
      run.push(layer);
    } else {
      flush();
      rasters.push(layer);
    }
  }
  flush();
  const [only, ...rest] = rasters;
  if (!only) throw new Error("Nothing to compose.");
  return rest.length === 0 ? only : n.raster_multimerge({ layers: rasters });
}

/** `layers` cut to the coverage of `mask`, over nothing. */
export function clipped(layers: readonly Layer[], mask: Drawing): Raster {
  return n.merge({
    base: n.background({ paint: [0, 0, 0, 0] }),
    overlay: compose(layers),
    mask: n.render_2d({ drawing: mask }),
    mask_mode: "alpha",
  });
}
