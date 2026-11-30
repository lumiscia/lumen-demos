import {
  Composition,
  frame,
  nodes as n,
  vec3,
  when,
  type Expr,
  type Num,
} from "@lumiscia/lumen-sdk";

import { camera } from "./components/camera.js";
import { WAY_OUT } from "./components/way-out.js";
import { journey } from "./journey.js";
import type { Raster } from "./lib/nodes.js";
import { inside } from "./rooms/inside.js";
import { open } from "./rooms/open.js";
import type { Room } from "./rooms/room.js";
import { round } from "./rooms/round.js";
import { FPS, FRAMES, H, W } from "./theme.js";

const ROOMS: readonly Room[] = [open, inside, round];

/** A room as the camera sees it, and its matte: white where its way out shows. */
interface Seen {
  readonly colour: Raster;
  readonly wayOut: Raster;
}

/** `beyond` showing through the way out of `here`. */
const through = (here: Seen, beyond: Raster): Raster =>
  n.merge({ base: here.colour, overlay: beyond, mask: here.wayOut, mask_mode: "red" });

export function createFilm(): Composition {
  const path = journey(ROOMS);
  const lens = camera(path);
  // Once the camera has left a room, the room stands a pass further on, on a clock a pass behind,
  // so it is the one the camera comes back to and the film loops without a seam.
  const views: readonly Seen[] = ROOMS.map((room) => {
    const left = frame.gte(room.crossing);
    const clock: Expr<number> = when(left, frame.sub(FRAMES), frame);
    const render = n.render_3d({
      supersample: 2,
      environment: 0,
      mattes: [WAY_OUT],
      scene: n.merge_3d({
        objects: [
          lens,
          n.merge_3d({
            position: when(left, vec3(...path.shift), vec3(0, 0, 0)),
            objects: [room.scene(clock)],
          }),
        ],
      }),
    });
    return {
      colour: n.merge({ base: room.sky(lens, clock), overlay: render.out.color }),
      wayOut: render.out.matte,
    };
  });
  const nth = (i: number): Seen => {
    const seen = views[i % views.length];
    if (!seen) throw new Error("There are no rooms.");
    return seen;
  };
  // In each room, the next one shows through its way out, and the one after through the next one's.
  const stages = views.map((here, i) => through(here, through(nth(i + 1), nth(i + 2).colour)));
  // The room the camera is in: each until its crossing, and the first again after the last.
  const current = ROOMS.reduceRight<Num>(
    (later, room, i) => when(frame.lt(room.crossing), i, later),
    0,
  );
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Type in depth",
      description:
        "Three phrases hung in depth, and one camera passing through a petal, a frame and a letter.",
    },
  }).addOutput(
    n.film_grain({
      source: n.switch({ selected_layer: current, layers: stages }),
      amount: 0.016,
      size: 1,
      response: 0,
      seed: frame,
    }),
  );
}
