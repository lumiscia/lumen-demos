import type { Composition } from "@lumiscia/lumen-shared";
import type { Film } from "../shared/film.js";
import { palette } from "../shared/palette.js";
import { composite, rectangle } from "../shared/scene.js";
import { beats } from "./motion/beats.js";
import { actors, ghosts, scatter } from "./parts/actors.js";
import { allocationMask, allocationOutlines, allocationTints } from "./parts/allocations.js";
import { departingTiles, keptTiles } from "./parts/tiles.js";
import { headline, meter } from "./parts/type.js";

function build(composition: Composition) {
  return composite(composition, [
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

/** Same image, less texture: each layer's texture shrinks to the union of its motion. */
export const textureBounds: Film = {
  name: "same-image-less-texture",
  frames: beats.duration * beats.fps,
  build,
};
