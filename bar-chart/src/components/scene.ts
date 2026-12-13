import { nodes as n, type NodeValue } from "@lumiscia/lumen-shared";

import { sceneShader } from "../shaders/scene.js";
import { H, SPLIT, W } from "../theme.js";

/** The backdrop, bars and axis, `SPLIT` pixels wider than the frame on either side. */
export function scene(): NodeValue<"raster"> {
  // The shader paints every pixel; the canvas only gives it its size.
  const canvas = n.background({ width: W + 2 * SPLIT, height: H });
  return { ...sceneShader.node(), inputs: { source: canvas } };
}
