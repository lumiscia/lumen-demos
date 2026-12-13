import { nodes as n, type NodeValue } from "@lumiscia/lumen-shared";

import { pipelineShader } from "../shaders/pipeline.js";

/** The pipeline on its graph paper, seen through the tracking camera. */
export function pipeline(): NodeValue<"raster"> {
  // The shader paints every pixel; the canvas only gives it the frame's size.
  return { ...pipelineShader.node(), inputs: { source: n.background() } };
}
