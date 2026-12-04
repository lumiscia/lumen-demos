import { expr, nodes as n, vec2 } from "@lumiscia/lumen-sdk";
import type { NodeValue } from "@lumiscia/lumen-sdk";
import { expression, layers, spec } from "@lumen-demos/bench-workload/sections/motion";
import type { Layer } from "@lumen-demos/bench-workload/sections/motion";
import { composition } from "../composition.js";

/** The workload's motion AST, compiled to a native expression. */
const scalar = (value: Layer["x"]) => expr<number>(expression(value));

const workloadLayers = (): NodeValue<"raster">[] =>
  layers.map((layer) => {
    const motion = {
      position: vec2(scalar(layer.x), scalar(layer.y)),
      scale: vec2(scalar(layer.scaleX), scalar(layer.scaleY)),
      rotation: scalar(layer.rotation),
      opacity: scalar(layer.opacity),
      motion_blur: 0,
    };
    if (layer.kind === "text")
      return n.text({
        ...motion,
        content: layer.content,
        font_family: layer.font,
        font_size: layer.size,
        font_weight: layer.weight,
        line_height: layer.size * 1.2,
        color: layer.color,
      });
    const geometry = n.shape_2d({
      position: motion.position,
      scale: motion.scale,
      rotation: motion.rotation,
      geometry_kind: layer.kind,
      width: layer.width,
      height: layer.height,
      border_radius: layer.kind === "rectangle" ? (layer.radius ?? 0) : 0,
    });
    const fill = n.fill_2d({ geometry, paint: layer.color, opacity: motion.opacity });
    return n.render_2d({ drawing: fill });
  });

/** Every layer is drawn natively, with its motion compiled to expressions. */
export const create = () =>
  composition(spec).addOutput(n.raster_multimerge({ layers: workloadLayers() }));
