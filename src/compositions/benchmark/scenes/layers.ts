import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { expression, layers } from "../../../../benchmarks/workload/index.js";
import { rectangle, text } from "../../../shared/graph/scene.js";

export function workloadLayers(composition: Composition): CompositionNode[] {
  return layers.map((layer) => {
    const common = {
      position: `=vec2(${expression(layer.x)}, ${expression(layer.y)})` as const,
      scale: `=vec2(${expression(layer.scaleX)}, ${expression(layer.scaleY)})` as const,
      rotation: `=${expression(layer.rotation)}` as const,
      opacity: `=${expression(layer.opacity)}` as const,
      motion_blur: 0,
    };
    return layer.kind === "rectangle"
      ? rectangle(composition, {
          ...common,
          width: layer.width,
          height: layer.height,
          fill_paint: layer.color,
        })
      : text(composition, {
          ...common,
          content: layer.content,
          font_family: layer.font,
          font_size: layer.size,
          font_weight: layer.weight,
          line_height: layer.size * 1.2,
          color: layer.color,
        });
  });
}
