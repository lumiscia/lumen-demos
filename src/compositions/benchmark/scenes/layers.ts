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
    if (layer.kind === "text")
      return text(composition, {
        ...common,
        content: layer.content,
        font_family: layer.font,
        font_size: layer.size,
        font_weight: layer.weight,
        line_height: layer.size * 1.2,
        color: layer.color,
      });
    return rectangle(composition, {
      ...common,
      geometry_kind: layer.kind,
      width: layer.width,
      height: layer.height,
      border_radius: layer.kind === "rectangle" ? (layer.radius ?? 0) : 0,
      fill_paint: layer.color,
    });
  });
}
