import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";
import { backdrop } from "../components/primitives.js";
import { actors, ghosts, scatter } from "./components/actors.js";
import { allocationMask, allocationOutlines, allocationTints } from "./components/allocations.js";
import { departingTiles, keptTiles } from "./components/tiles.js";
import { headline, meter } from "./components/type.js";
import { beats } from "./timing.js";

/** Same image, less texture: each layer's texture shrinks to the union of its motion. */
export const textureBounds = defineComposition({
  name: "same-image-less-texture",
  duration: beats.duration * beats.fps,
  build: () =>
    n.raster_multimerge({
      layers: [
        backdrop(),
        ...allocationTints(),
        keptTiles(allocationMask()),
        ...departingTiles(),
        ...ghosts(),
        ...scatter(),
        ...actors(),
        ...allocationOutlines(),
        ...headline(),
        ...meter(),
      ],
    }),
});
