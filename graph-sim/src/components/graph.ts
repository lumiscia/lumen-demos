import { nodes as n, type NodeValue } from "@lumiscia/lumen-shared";

import { graphShader } from "../shaders/graph.js";

/** The flower, its chain of circles and the plot of its height. */
export function graph(): NodeValue<"raster"> {
  // The shader paints every pixel; the canvas only gives it the frame's size.
  return { ...graphShader.node(), inputs: { source: n.background() } };
}
