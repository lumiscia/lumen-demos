import {
  nodes as n,
  vec3,
  type Expr,
  type NodeValue,
  type Num,
  type Vec3Value,
} from "@lumiscia/lumen-shared";
import { curve, sample, type Knot } from "../lib/curve.js";
import { add, length, type Point } from "../lib/space.js";
import { FRAMES } from "../theme.js";

export type Scene = NodeValue<"scene">;

/** The lens's field of view in degrees. */
const FOV = 46;
/** Frames between the keys of the camera's travel. */
const STEP = 6;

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

/** The camera on one clock: its place and its turns in degrees, applied yaw, pitch, then roll. */
export interface Lens {
  readonly position: Expr<Vec3Value>;
  readonly yaw: Num;
  readonly pitch: Num;
  readonly roll: Num;
  readonly fov: Num;
}

const DEG = 180 / Math.PI;

/** Yaw and pitch that turn the camera's −Z toward `look` from `eye`. */
function aim(eye: Point, look: Point): readonly [number, number] {
  const [dx, dy, dz] = [look[0] - eye[0], look[1] - eye[1], look[2] - eye[2]];
  return [Math.atan2(-dx, -dz) * DEG, Math.atan2(dy, Math.hypot(dx, dz)) * DEG];
}

/** The camera's keys: how far along the path it is by frame, its place by that distance, and its turns by frame. */
export interface Keys {
  readonly travel: readonly Knot[];
  readonly place: Readonly<Record<"x" | "y" | "z", readonly Knot[]>>;
  readonly turn: Readonly<Record<"yaw" | "pitch" | "roll", readonly Knot[]>>;
}

/** Knots that come to rest wherever the value turns back, so a turn eases out of one and into the next. */
function resting(knots: readonly Knot[]): Knot[] {
  return knots.map((knot, i) => {
    const [a, b] = [knots[i - 1], knots[i + 1]];
    const passing = a && b && (knot.value - a.value) * (b.value - knot.value) > 0;
    return passing ? knot : { ...knot, slope: 0 };
  });
}

/**
 * Distance by frame from one pin to the next, keyed every `STEP` frames. The camera leaves `a` and
 * reaches `b` at their own speeds and is not changing speed at either, so its speed swells and
 * settles without a corner.
 */
function glide(a: Required<Knot>, b: Required<Knot>): Required<Knot>[] {
  const [frames, rise] = [b.at - a.at, b.value - a.value];
  const knots: Required<Knot>[] = [];
  for (let at = a.at; at < b.at; at += STEP) {
    const u = (at - a.at) / frames;
    const [u2, u3, u4, u5] = [u ** 2, u ** 3, u ** 4, u ** 5];
    knots.push({
      at,
      value:
        a.value +
        rise * (10 * u3 - 15 * u4 + 6 * u5) +
        frames * a.slope * (u - 6 * u3 + 8 * u4 - 3 * u5) +
        frames * b.slope * (-4 * u3 + 7 * u4 - 3 * u5),
      slope:
        (rise / frames) * (30 * u2 - 60 * u3 + 30 * u4) +
        a.slope * (1 - 18 * u2 + 32 * u3 - 15 * u4) +
        b.slope * (-12 * u2 + 28 * u3 - 15 * u4),
    });
  }
  return knots;
}

/** The frame on which `travel`, which only rises, reaches `distance`. */
function arrival(travel: readonly Knot[], distance: number): number {
  let [early, late] = [travel[0]?.at ?? 0, travel[travel.length - 1]?.at ?? 0];
  for (let i = 0; i < 40; i++) {
    const middle = (early + late) / 2;
    if (sample(travel, middle) < distance) early = middle;
    else late = middle;
  }
  return (early + late) / 2;
}

/**
 * The path as keys, with the pass before it and the pass after. Distance is measured along the
 * straight lines between poses. A turn is keyed to the frame the camera reaches its pose on, so
 * it eases over time however fast the camera is travelling.
 */
export function keys(path: Path): Keys {
  const first = path.poses[0];
  if (!first) throw new Error("The path needs a pose.");
  const eyes = [...path.poses.map((pose) => pose.eye), add(first.eye, path.shift)];
  let lap = 0;
  const along = eyes.map((eye, i) => (lap += length(add(eye, eyes[i - 1] ?? eye, -1))));
  const passes = [-1, 0, 1];
  const pins = passes.flatMap((pass) =>
    path.pins.map((pin) => ({
      at: pin.at + pass * FRAMES,
      value: (along[pin.pose] ?? 0) + pass * lap,
      pace: pin.pace,
    })),
  );
  const paced = pins.map((pin, i) => {
    const [a, b] = [pins[i - 1] ?? pin, pins[i + 1] ?? pin];
    const average = (b.value - a.value) / (b.at - a.at || 1);
    return { at: pin.at, value: pin.value, slope: average * pin.pace };
  });
  const travel = paced.flatMap((pin, i) => {
    const next = paced[i + 1];
    return next ? glide(pin, next) : [pin];
  });
  const place: Record<"x" | "y" | "z", Knot[]> = { x: [], y: [], z: [] };
  const turn: Record<"yaw" | "pitch" | "roll", Knot[]> = { yaw: [], pitch: [], roll: [] };
  for (const pass of passes) {
    path.poses.forEach((pose, i) => {
      const distance = (along[i] ?? 0) + pass * lap;
      const eye = add(pose.eye, path.shift, pass);
      place.x.push({ at: distance, value: eye[0] });
      place.y.push({ at: distance, value: eye[1] });
      place.z.push({ at: distance, value: eye[2] });
      if (!pose.look && pose.roll === undefined) return;
      const at = arrival(travel, distance);
      if (pose.look) {
        const [yaw, pitch] = aim(eye, add(pose.look, path.shift, pass));
        turn.yaw.push({ at, value: yaw });
        turn.pitch.push({ at, value: pitch });
      }
      if (pose.roll !== undefined) turn.roll.push({ at, value: pose.roll });
    });
  }
  return {
    travel: travel.filter(({ at }) => at >= -FRAMES / 2 - 2 * STEP && at <= FRAMES + 2 * STEP),
    place,
    turn: { yaw: resting(turn.yaw), pitch: resting(turn.pitch), roll: resting(turn.roll) },
  };
}

/** The camera on `clock`, which may run from a pass before the film to the end of it. */
export function lens(path: Path, clock: Num): Lens {
  const { travel, place, turn } = keys(path);
  const along = curve(clock, travel);
  return {
    position: vec3(curve(along, place.x), curve(along, place.y), curve(along, place.z)),
    yaw: curve(clock, turn.yaw),
    pitch: curve(clock, turn.pitch),
    roll: curve(clock, turn.roll),
    fov: FOV,
  };
}

export function camera(view: Lens): Scene {
  return n.camera_3d({
    position: view.position,
    rotation: vec3(view.pitch, view.yaw, view.roll),
    fov: view.fov,
    near: 0.02,
    far: 400,
  });
}
