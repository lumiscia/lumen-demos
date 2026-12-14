import { Composition, type AssetDeclarations, type DefinedAssets } from "@lumiscia/lumen-shared";
import type { SectionSpec } from "@lumen-demos/bench-workload";
import { rectangle, render } from "./draw.js";

/** An empty composition at the section's size, rate and length. */
export const composition = (spec: SectionSpec, assets?: DefinedAssets<AssetDeclarations>) =>
  new Composition({
    metadata: { name: `Benchmark / ${spec.title}` },
    render_settings: { width: spec.width, height: spec.height },
    timeline: { fps: spec.fps, duration_seconds: spec.seconds },
    ...(assets === undefined ? {} : { assets }),
  });

/** A flat full-frame fill, drawn under everything else. */
export const backdrop = (spec: SectionSpec, color: `#${string}`) =>
  render(rectangle({ x: 0, y: 0, width: spec.width, height: spec.height }, color));
