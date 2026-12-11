import { layers, spec } from "@lumen-demos/bench-workload/sections/motion";
import { layerStyle } from "@lumen-demos/bench-workload/sections/motion/css";
import { byId, registerClock } from "../../browser.js";

const elements = layers.map((layer) => ({ layer, element: byId(layer.id) }));

registerClock(spec.id, spec.seconds, (seconds) => {
  for (const { layer, element } of elements) {
    const style = layerStyle(layer, seconds);
    element.style.transform = style.transform;
    element.style.opacity = String(style.opacity);
  }
});
