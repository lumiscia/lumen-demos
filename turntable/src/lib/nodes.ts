import { nodes as n, type NodeValue } from "@lumiscia/lumen-sdk";

export type Raster = NodeValue<"raster">;
export type Scene = NodeValue<"scene">;

/** Rasters one over another, the first lowest. */
export const stack = (...layers: Raster[]): Raster => n.raster_multimerge({ layers });
