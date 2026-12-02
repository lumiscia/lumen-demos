import {
  ease,
  nodes as n,
  tween,
  type Expr,
  type HexColor,
  type NodeValue,
} from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Scene = NodeValue<"scene">;
export type Material = NodeValue<"material">;

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });

export const group = (...objects: Scene[]): Scene => n.merge_3d({ objects });

/** `objects` from frame `from` until `to`, and nothing evaluated outside them. */
export const during = (from: number, to: number, ...objects: Scene[]): Scene =>
  n.merge_3d({ visible: `=frame >= ${from} && frame < ${to}` as const, objects });

/** A matt surface. */
export const matt = (color: HexColor): Material => n.material_3d({ color, roughness: 1 });

/** A matt surface that gives off some of its own colour, so its shaded side keeps it. */
export const leafy = (color: HexColor): Material =>
  n.material_3d({ color, roughness: 1, emissive: 0.22 });

/** A surface no shadow shows on and that casts none, for the parts of the scene shadows never reach. */
export const plain = (color: HexColor, emissive = 0): Material =>
  n.material_3d({
    color,
    roughness: 1,
    emissive,
    cast_shadows: false,
    receive_shadows: false,
  });

/** A surface that shows its exact colour, though shadows still fall on it a little. */
export const flat = (color: HexColor): Material =>
  n.material_3d({ color, unlit: true, unlit_shadows: 0.4 });

/** 0, rising to 1 over `rise` frames from `at`, and falling back over `fall`. */
export const pulse = (at: number, rise: number, fall: number): Expr<number> =>
  tween(0, 1, at, rise, ease.outQuad).mul(tween(1, 0, at + rise, fall, ease.inOutSine));
