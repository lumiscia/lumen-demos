import type { Layer, Raster } from "../lib/nodes.js";
import { pixelArtShader } from "../shaders/pixel-art.js";

/** The diorama's two passes, at the art's size. */
export interface Passes {
  /** Each pixel's material, and where it is on a fall. */
  readonly key: Raster;
  /** The light falling on each pixel. */
  readonly light: Raster;
}

/** The diorama painted as pixel art, at the size of its passes. */
export function pixelArt({ key, light }: Passes): Layer {
  return { ...pixelArtShader.node(), inputs: { source: [key, light] } };
}
