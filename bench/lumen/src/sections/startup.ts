import { nodes as n, vec2 } from "@lumiscia/lumen-sdk";
import { spec, startup } from "@lumen-demos/bench-workload/sections/startup";
import { backdrop, composition } from "../composition.js";

export const create = () =>
  composition(spec).addOutput(
    n.raster_multimerge({
      layers: [
        backdrop(spec, startup.background),
        n.text({
          content: startup.text,
          font_family: startup.font,
          font_size: startup.size,
          font_weight: startup.weight,
          line_height: startup.size * 1.2,
          color: startup.ink,
          position: vec2(startup.x, startup.y),
        }),
      ],
    }),
  );
