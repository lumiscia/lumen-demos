import {
  ease,
  expr,
  nodes as n,
  tween,
  type Color,
  type Expr,
  type HexColor,
  type NodeValue,
} from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Drawing = NodeValue<"drawing">;
export type Scene = NodeValue<"scene">;
export type Material = NodeValue<"material">;

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });

/** Rasterizes drawings, the first lowest, in one pass. */
export const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: n.merge_2d({ drawings }) });

export const group = (...objects: Scene[]): Scene => n.merge_3d({ objects });

/** `objects` from frame `from` until `to`, and nothing evaluated outside them. */
export const during = (from: number, to: number, ...objects: Scene[]): Scene =>
  n.merge_3d({ visible: `=frame >= ${from} && frame < ${to}` as const, objects });

export const sum = (parts: readonly Expr<number>[]): Expr<number> =>
  parts.reduce((total, part) => total.add(part), expr<number>("0"));

/** A matt surface. */
export const matt = (color: HexColor, emissive = 0): Material =>
  n.material_3d({ color, roughness: 1, emissive });

/** A small ball, one unit across. */
export const ball = (material: Material): Scene =>
  n.lathe_3d({
    geometry: n.path_2d({
      data: `M ${Array.from({ length: 7 }, (_, i) => {
        const a = (i / 6 - 0.5) * Math.PI;
        return `${(50 * Math.cos(a)).toFixed(2)} ${(-50 * Math.sin(a)).toFixed(2)}`;
      }).join(" L ")}`,
    }),
    segments: 12,
    material,
  });

/** A surface that shows its exact colour and casts no shadow. */
export const unshaded = (
  color: HexColor | Expr<Color>,
  opacity: number | Expr<number> = 1,
): Material => n.material_3d({ color, unlit: true, cast_shadows: false, opacity });

/** 0, rising to 1 over `rise` frames from `at`, and falling back over `fall`. */
export const pulse = (at: number, rise: number, fall: number): Expr<number> =>
  tween(0, 1, at, rise, ease.outQuad).mul(tween(1, 0, at + rise, fall, ease.inOutSine));

/** A repeatable spread of numbers in [0, 1). */
export function spread(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** The item `at` of the way through `items`, from 0 up to 1. */
export const pick = <T>(items: readonly [T, ...T[]], at: number): T =>
  items[Math.floor(at * items.length)] ?? items[0];
