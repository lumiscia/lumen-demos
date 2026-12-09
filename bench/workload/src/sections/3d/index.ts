import { sheenChair } from "../../media.js";
import { defineSection } from "../../section.js";
export { easings, sample, segments } from "../../track.js";
export type { Ease, Key, Track } from "../../track.js";

export const spec = defineSection({
  id: "3d",
  title: "3D",
  summary:
    "Thirty seconds of a glTF chair with sheen fabric on a lit ground plane, eight spinning primitives and extruded type, under a shadowing key, a fill and ambient light, seen by a camera that sweeps 180° around the front with a crane, then swings back and forth.",
  seconds: 30,
  media: [sheenChair],
  stills: [15, 90, 165, 299, 450, 600, 750, 899],
});

export * from "./pose.js";
export * from "./scene.js";
