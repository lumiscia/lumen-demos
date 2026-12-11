import { Composition } from "@lumiscia/lumen-sdk";
import type { SectionSpec } from "@lumen-demos/bench-workload";
import { rectangle, render } from "./draw.js";

/** An empty composition at the section's size, rate and length. */
export const composition = (spec: SectionSpec) =>
  new Composition({
    metadata: { name: `Benchmark / ${spec.title}` },
    renderSettings: { width: spec.width, height: spec.height },
    timeline: { fps: spec.fps, durationSeconds: spec.seconds },
  });

/** A flat full-frame fill, drawn under everything else. */
export const backdrop = (spec: SectionSpec, color: `#${string}`) =>
  render(rectangle({ x: 0, y: 0, width: spec.width, height: spec.height }, color));
