import { nodes as n, type NodeValue } from "@lumiscia/lumen-shared";

/** A slight barrel lens with the colours split a little toward the corners, then sharpened. */
export function lens(source: NodeValue<"raster">): NodeValue<"raster"> {
  return n.sharpen({
    source: n.lens_distortion({ source, k1: 0.035, chromatic_aberration: 0.0015, fit: "fill" }),
    amount: 0.35,
    radius: 1,
  });
}
