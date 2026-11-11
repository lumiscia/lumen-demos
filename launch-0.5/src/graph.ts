import type { Composition, NodeInput, NodeKind, NodeReference } from "@lumiscia/lumen-shared";
import type { Clock } from "./clock.js";
import type { Hex } from "./palette.js";

/** A shot adds its layers to the graph and returns their merge, timed by its local clock. */
export type Shot = (g: Graph, t: Clock) => NodeReference;

export type Params<K extends NodeKind> = NonNullable<NodeInput<K>["params"]>;
export type Shape = Params<"shape">;
export type PathParams = Params<"path">;

export interface ShadowOptions {
  readonly dx?: number;
  readonly dy?: number;
  readonly radius?: number;
  readonly opacity?: number;
}

/** The film's node graph, with a single background node per colour. */
export class Graph {
  readonly #backgrounds = new Map<string, NodeReference>();

  constructor(readonly composition: Composition) {}

  add<K extends NodeKind>(node: NodeInput<K> & { readonly type: K }) {
    return this.composition.addNode(node);
  }

  bg(color: Hex): NodeReference {
    let node = this.#backgrounds.get(color);
    if (node === undefined) {
      node = this.add({ type: "background", params: { paint: color } });
      this.#backgrounds.set(color, node);
    }
    return node;
  }

  clear(): NodeReference {
    return this.bg("#00000000");
  }

  stack(...layers: NodeReference[]): NodeReference {
    return this.add({ type: "raster_multimerge", inputs: { layers } });
  }

  merge(
    base: NodeReference,
    overlay: NodeReference,
    params?: Params<"merge">,
    mask?: NodeReference,
  ): NodeReference {
    return this.add({
      type: "merge",
      ...(params === undefined ? {} : { params }),
      inputs: { base, overlay, ...(mask === undefined ? {} : { mask }) },
    });
  }

  /** An effect node that reads `source`. */
  fx<K extends NodeKind>(type: K, source: NodeReference, params: Params<K>): NodeReference {
    return this.add({ type, params, inputs: { source } } as unknown as NodeInput<K> & {
      readonly type: K;
    });
  }

  shape(params: Shape): NodeReference {
    return this.add({ type: "shape", params });
  }

  rect(x: number, y: number, w: number, h: number, fill: Hex, extra: Shape = {}): NodeReference {
    return this.shape({
      geometry_kind: "rectangle",
      position: [x, y],
      width: w,
      height: h,
      fill_paint: fill,
      ...extra,
    });
  }

  disc(cx: number, cy: number, d: number, fill: Hex, extra: Shape = {}): NodeReference {
    return this.shape({
      geometry_kind: "ellipse",
      position: [cx - d / 2, cy - d / 2],
      width: d,
      height: d,
      fill_paint: fill,
      anchor: [d / 2, d / 2],
      ...extra,
    });
  }

  path(
    data: NonNullable<PathParams["data"]>,
    style: {
      readonly fill?: Hex;
      readonly stroke?: Hex;
      readonly width?: PathParams["stroke_width"];
    } & PathParams,
  ): NodeReference {
    const { fill, stroke, width = 2, ...extra } = style;
    return this.add({
      type: "path",
      params: {
        data,
        fill_enabled: fill !== undefined,
        stroke_enabled: stroke !== undefined,
        ...(fill === undefined ? {} : { fill_paint: fill }),
        ...(stroke === undefined ? {} : { stroke_paint: stroke, stroke_width: width }),
        ...extra,
      },
    });
  }

  /** A soft shadow under a layer, so it reads as paper lying on paper. */
  shadow(
    source: NodeReference,
    { dx = 8, dy = 12, radius = 14, opacity = 0.3 }: ShadowOptions = {},
  ) {
    return this.fx("shadow", source, {
      color: "#1c0a04",
      offset_x: dx,
      offset_y: dy,
      radius,
      opacity,
    });
  }

  /** Fills the bright part of a soft white-on-black mask with a flat colour, hard-edged. */
  crisp(mask: NodeReference, fill: Hex, lo = 0.3, hi = 0.36): NodeReference {
    const hard = this.fx("levels", mask, { black_point: lo, white_point: hi });
    return this.merge(this.clear(), this.bg(fill), { mask_mode: "luma" }, hard);
  }
}
