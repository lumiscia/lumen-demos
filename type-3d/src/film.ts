import { Composition, frame, nodes as n, when, type Expr } from "@lumiscia/lumen-shared";
import { camera, lens, type Lens, type Path, type Scene } from "./components/camera.js";
import { ASPECT, bars, finish } from "./components/finish.js";
import type { Raster } from "./components/sky.js";
import { BLACK } from "./components/word.js";
import { add } from "./lib/space.js";
import type { Room } from "./shots/shot.js";
import { inside } from "./shots/inside.js";
import { open } from "./shots/open.js";
import { round } from "./shots/round.js";
import { FPS, FRAMES, H, W } from "./theme.js";
import { CROSSINGS, SETTLES, beat } from "./timing.js";

const ROOMS: readonly Room[] = [open, inside, round];

/** The camera's pace against its average: settled into a room, and through a way out. */
const SETTLED = 0.65;
const THROUGH = 1.35;

/**
 * The camera's poses through every room. It is slowest where each room settles and fastest through
 * the way out, on the crossing. The next pass begins as far past the last way out as the pose
 * before it stands short of it.
 */
export function journey(): Path {
  const poses = ROOMS.flatMap((room) => room.poses);
  const [first, before, last] = [poses[0], poses[poses.length - 2], poses[poses.length - 1]];
  if (!first || !before || !last) throw new Error("The rooms need at least two poses.");
  let count = 0;
  const pins = ROOMS.flatMap((room, i) => {
    const [settle, crossing] = [SETTLES[i], CROSSINGS[i]];
    if (settle === undefined || crossing === undefined)
      throw new Error(`The room "${room.name}" has no beats to cross on.`);
    const start = count;
    count += room.poses.length;
    return [
      { pose: start + 1, at: settle, pace: SETTLED },
      { pose: count - 1, at: crossing, pace: THROUGH },
    ];
  });
  const ahead = add(last.eye, add(last.eye, before.eye, -1));
  return { poses, pins, shift: add(ahead, first.eye, -1) };
}

/**
 * The first room's clock runs a pass early once the film is past its middle, so the room the last
 * one opens onto is the first, as it is a pass before the film begins.
 */
const clocks: readonly Expr<number>[] = [
  when(frame.gte(FRAMES / 2), frame.sub(FRAMES), frame),
  frame,
  frame,
];

/** A room as the camera sees it, and its matte: white where its way out is. */
interface Seen {
  readonly colour: Raster;
  readonly matte: Raster;
}

const through = (here: Seen, beyond: Raster): Raster =>
  n.merge({ base: here.colour, overlay: beyond, mask: here.matte, mask_mode: "luma" });

function draw(scene: Scene, view: Lens): Raster {
  return n.render_3d({
    supersample: 2,
    environment: 0,
    scene: n.merge_3d({ objects: [camera(view), scene] }),
  });
}

export function createFilm(): Composition {
  const path = journey();
  const views: readonly Seen[] = ROOMS.map((room, i) => {
    const clock = clocks[i] ?? frame;
    const view = lens(path, clock);
    return {
      colour: n.merge({
        base: room.sky(view, clock),
        overlay: draw(room.scene("colour", clock), view),
      }),
      matte: n.merge({
        base: n.background({ paint: BLACK }),
        overlay: draw(room.scene("matte", clock), view),
      }),
    };
  });
  const nth = (i: number): Seen => {
    const seen = views[i % views.length];
    if (!seen) throw new Error("There are no rooms.");
    return seen;
  };
  // In each room, the next one shows through the room's way out, and the one after through the next one's.
  const stages = views.map((here, i) => through(here, through(nth(i + 1), nth(i + 2).colour)));
  const [first, second, third] = CROSSINGS;
  const room = when(frame.lt(first), 0, when(frame.lt(second), 1, when(frame.lt(third), 2, 0)));
  // The crop eases in toward the first way out, and is wide again at the end.
  const sides = bars(
    ASPECT.wide,
    [
      [beat(3) - 18, ASPECT.classic],
      [beat(9) - 18, ASPECT.tall],
      [beat(11) - 18, ASPECT.wide],
    ],
    36,
  );
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Type in depth",
      description:
        "Three phrases hung in depth, and one camera passing through a petal, a frame and a letter.",
    },
  }).addOutput(finish(n.switch({ selected_layer: room, layers: stages }), sides));
}
