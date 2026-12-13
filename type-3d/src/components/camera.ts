import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { add, length, type Point } from "../lib/space.js";
import { arrival, glide, type Mark } from "../lib/travel.js";
import { smooth, type Knot } from "../lib/motion.js";
import type { Scene } from "../lib/nodes.js";
import { FOV, FRAMES } from "../theme.js";

/** Frames between the samples of the camera's travel. */
const STEP = 6;
const DEG = 180 / Math.PI;

/**
 * A place the camera passes. `look` is the point it is turned toward there and `roll` how far it
 * leans; a pose without one only shapes the path, and the turn or the lean flows on past it.
 */
export interface Pose {
  readonly eye: Point;
  readonly look?: Point;
  readonly roll?: number;
}

/** The pose the camera passes on frame `at`, at `pace` times its average speed over the stretches either side. */
export interface Pin {
  readonly pose: number;
  readonly at: number;
  readonly pace: number;
}

/**
 * The camera's journey: the poses of one pass of the film in order, which then repeats `shift`
 * further on. Only the pins are timed; between two the camera eases from one pace to the next.
 */
export interface Path {
  readonly poses: readonly Pose[];
  readonly pins: readonly Pin[];
  readonly shift: Point;
}

/** Yaw and pitch that turn the camera's −Z toward `look` from `eye`. */
function aim(eye: Point, look: Point): readonly [number, number] {
  const [dx, dy, dz] = [look[0] - eye[0], look[1] - eye[1], look[2] - eye[2]];
  return [Math.atan2(-dx, -dz) * DEG, Math.atan2(dy, Math.hypot(dx, dz)) * DEG];
}

/** The pass before the film, the film's own and the one after, so the camera flows across the loop. */
const PASSES = [-1, 0, 1] as const;

/**
 * The camera along `path` on the film's frame. Distance is measured along the straight lines
 * between poses, and the camera's place follows the smooth curve through them by distance. A turn
 * is keyed to the frame the camera reaches its pose on, so it eases over time however fast the
 * camera is travelling.
 */
export function camera(path: Path): Scene {
  const first = path.poses[0];
  if (!first) throw new Error("The path needs a pose.");
  const eyes = [...path.poses.map((pose) => pose.eye), add(first.eye, path.shift)];
  let lap = 0;
  const along = eyes.map((eye, i) => (lap += length(add(eye, eyes[i - 1] ?? eye, -1))));

  const pins = PASSES.flatMap((pass) =>
    path.pins.map((pin) => ({
      at: pin.at + pass * FRAMES,
      distance: (along[pin.pose] ?? 0) + pass * lap,
      pace: pin.pace,
    })),
  );
  const marks: Mark[] = pins.map((pin, i) => {
    const [a, b] = [pins[i - 1] ?? pin, pins[i + 1] ?? pin];
    const average = (b.distance - a.distance) / (b.at - a.at || 1);
    return { at: pin.at, distance: pin.distance, speed: average * pin.pace };
  });
  const travelled = glide(marks);
  const [start, end] = [marks[0]?.at ?? 0, marks[marks.length - 1]?.at ?? 0];

  const places: { distance: number; eye: Point }[] = [];
  const turns: Record<"yaw" | "pitch" | "roll", Knot[]> = { yaw: [], pitch: [], roll: [] };
  for (const pass of PASSES) {
    path.poses.forEach((pose, i) => {
      const distance = (along[i] ?? 0) + pass * lap;
      const eye = add(pose.eye, path.shift, pass);
      places.push({ distance, eye });
      if (!pose.look && pose.roll === undefined) return;
      const at = arrival(travelled, distance, start, end);
      if (pose.look) {
        const [yaw, pitch] = aim(eye, add(pose.look, path.shift, pass));
        turns.yaw.push({ at, value: yaw });
        turns.pitch.push({ at, value: pitch });
      }
      if (pose.roll !== undefined) turns.roll.push({ at, value: pose.roll });
    });
  }
  const [firstPlace, ...restPlaces] = places.map(({ distance, eye }) =>
    e.key(distance, e.vec3(...eye)),
  );
  if (!firstPlace) throw new Error("The path needs a pose.");

  const distance = e.sampled_keys(travelled, { start: 0, end: FRAMES, step: STEP });
  return n.camera_3d({
    position: e.keyframes(distance, "smooth", firstPlace, ...restPlaces),
    rotation: e.vec3(
      smooth(e.frame, turns.pitch),
      smooth(e.frame, turns.yaw),
      smooth(e.frame, turns.roll),
    ),
    fov: FOV,
    near: 0.02,
    far: 400,
  });
}
