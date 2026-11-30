import { Composition, nodes as n, vec2 } from "@lumiscia/lumen-sdk";
import type { SectionSpec } from "@lumen-demos/bench-workload";

/** An empty composition at the section's size, rate and length. */
export const composition = (spec: SectionSpec) =>
  new Composition({
    metadata: { name: `Benchmark / ${spec.title}` },
    renderSettings: { width: spec.width, height: spec.height },
    timeline: { fps: spec.fps, durationSeconds: spec.seconds },
  });

/** A flat full-frame fill, drawn under everything else. */
export const backdrop = (spec: SectionSpec, color: `#${string}`) =>
  n.render_2d({
    drawing: n.fill_2d({
      geometry: n.shape_2d({
        geometry_kind: "rectangle",
        width: spec.width,
        height: spec.height,
        position: vec2(0, 0),
      }),
      paint: color,
    }),
  });
