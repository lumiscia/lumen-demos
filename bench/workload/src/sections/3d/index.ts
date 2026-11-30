import { sheenChair } from "../../media.js";
import { defineSection } from "../../section.js";

export const spec = defineSection({
  id: "3d",
  title: "3D",
  summary:
    "A glTF chair with sheen fabric on a lit ground plane, eight spinning primitives and extruded type, under a shadowing key, a fill and ambient light, seen by a camera orbiting 180° with a crane.",
  seconds: 10,
  media: [sheenChair],
  stills: [15, 90, 165, 240, 299],
});

export * from "./pose.js";
export * from "./scene.js";
