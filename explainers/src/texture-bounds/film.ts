import { defineComposition } from "@lumiscia/lumen-shared";
import { backdrop, compose } from "../lib/draw.js";
import { palette, typefaces } from "../theme.js";
import { actors, ghosts, scatter } from "./components/actors.js";
import { allocationOutlines, allocationTints } from "./components/allocations.js";
import { departingTiles, keptTiles } from "./components/tiles.js";
import { headline } from "./components/headline.js";
import { meter } from "./components/meter.js";
import { beats } from "./timing.js";

/** Same image, less texture: each layer's texture shrinks to the union of its motion. */
export const textureBounds = defineComposition({
  name: "same-image-less-texture",
  assets: typefaces,
  timeline: { fps: beats.fps, duration_seconds: beats.duration },
  root: compose([
    backdrop(palette.paper),
    ...allocationTints(),
    keptTiles(),
    ...departingTiles(),
    ...ghosts(),
    ...scatter(),
    ...actors(),
    ...allocationOutlines(),
    ...headline(),
    ...meter(),
  ]),
});
