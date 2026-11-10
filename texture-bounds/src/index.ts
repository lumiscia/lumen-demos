import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { palette } from "./shared/palette.js";
import { createScene, finish, rectangle } from "./shared/scene.js";
import { beats } from "./motion/beats.js";
import { actors, ghosts, scatter } from "./parts/actors.js";
import { allocationMask, allocationOutlines, allocationTints } from "./parts/allocations.js";
import { departingTiles, keptTiles } from "./parts/tiles.js";
import { headline, meter } from "./parts/type.js";

function create() {
  const composition = createScene("Texture domains / same image, less texture", beats.duration);
  return finish(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    ...allocationTints(composition),
    keptTiles(composition, allocationMask(composition)),
    ...departingTiles(composition),
    ...ghosts(composition),
    ...scatter(composition),
    ...actors(composition),
    ...allocationOutlines(composition),
    ...headline(composition),
    ...meter(composition),
  ]);
}

export default {
  id: "texture-bounds",
  title: "Same image. Less texture.",
  description:
    "Each layer's texture shrinks from the full canvas to the union of its motion over the timeline; unknown bounds fall back to the full frame.",
  fonts,
  create,
} satisfies Demo;
