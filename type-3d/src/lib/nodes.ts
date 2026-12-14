import type { NodeMatteOf, NodeSource, NodeValue } from "@lumiscia/lumen-shared";

/** A 3D scene value, for a `merge_3d`'s `objects` or a `render_3d`'s `scene`. */
export type Scene = NodeValue<"scene">;
/** Anything that reads as a picture: a raster node value, or a named output such as `render.out.color`. */
export type Raster = NodeSource<"raster">;
/** A named matte of a `render_3d`, such as `render.mattes.way_out`. */
export type Matte = NodeMatteOf;
