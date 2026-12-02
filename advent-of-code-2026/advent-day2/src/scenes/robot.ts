import {
  cos,
  ease,
  frame,
  hex,
  key,
  keyframes,
  nodes as n,
  sin,
  tween,
  vec3,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-sdk";

import { arcHeight, group, matt, pulse, sum, unshaded, type Scene } from "../lib/nodes.js";
import { cylinder, sphere } from "../lib/solids.js";
import { FLOOR, PRESS, trackAt, type Point } from "../layout.js";
import { colourAt } from "../puzzle.js";
import { INK, RAINBOW, STEEL, WHITE } from "../theme.js";
import { CUES, DONE, ENCORE, FRAMES, JUMPS, type Jump } from "../timing.js";

/** How far the robot is turned from facing the camera towards the way it travels. */
const HEADING = 42;
/** The height it somersaults about. */
const MIDDLE = 0.85;

/** How far through a jump the robot is, from 0 to 1. */
const through = (jump: Jump): Expr<number> => frame.sub(jump.at).div(jump.frames).clamp(0, 1);

/** Where the robot's feet are: on a waypoint, or on the arc of a jump. */
function feet() {
  const [x, z] = trackAt(0);
  const along = (axis: 0 | 1) =>
    sum(JUMPS.map((jump) => through(jump).mul(trackAt(jump.to)[axis] - trackAt(jump.from)[axis])));
  const rise = sum(JUMPS.map((jump) => arcHeight(through(jump), jump.height)));
  // A landing presses its waypoint down, and the robot with it.
  const dip = sum(JUMPS.map((jump) => pulse(jump.land, 5, 24).mul(PRESS)));
  return vec3(along(0).add(x), rise.sub(dip).add(FLOOR + 0.02), along(1).add(z));
}

/** How far the robot is crouched: into each jump and out of each landing, less as it stretches. */
const crouch = sum(
  JUMPS.flatMap((jump) => [
    pulse(jump.at - 13, 11, 6).mul(0.2),
    pulse(jump.at, 8, 16).mul(-0.1),
    pulse(jump.land - 2, 6, 18).mul(0.22),
  ]),
);

/** How far up the arms are: thrown up by each jump, and twice more in a cheer at the end. */
const arms = sum([
  ...JUMPS.map((jump) => pulse(jump.at - 2, 10, jump.frames - 4)),
  pulse(DONE + 26, 10, 22),
  pulse(DONE + 58, 10, 22),
]);

/** Small bounces of joy once the program has run. */
const cheer = sum([pulse(DONE + 24, 11, 13), pulse(DONE + 56, 11, 13)]).mul(0.3);

/** The lamp's colour: the letter being run, and back to the start's for the loop. */
function lamp() {
  const start = colourAt(0);
  const turns = [
    ...CUES.map((cue) => ({ at: cue.read, frames: 8, to: cue.letter })),
    { at: ENCORE.at + 20, frames: 24, to: start },
  ];
  const keys = turns.flatMap(({ at, frames, to }, i) => [
    key(at, hex(RAINBOW[turns[i - 1]?.to ?? start].face)),
    key(at + frames, hex(RAINBOW[to].face)),
  ]);
  return keyframes(frame, "linear", key(0, hex(RAINBOW[start].face)), ...keys);
}

/** A rounded block facing +Z, centred on `position`. */
function block([w, h, d]: Point, corner: number, position: Point, color: HexColor): Scene {
  return n.extrude_3d({
    geometry: n.shape_2d({
      geometry_kind: "rectangle",
      width: w * 100,
      height: h * 100,
      border_radius: corner * 100,
      position: [(-w * 100) / 2, (-h * 100) / 2],
    }),
    depth: d,
    bevel_size: Math.min(corner, d / 2) * 0.7,
    bevel_segments: 6,
    position,
    material: n.material_3d({ color, roughness: 0.42 }),
  });
}

/** A capsule of an eye, shut for a few frames now and then. */
function eye(x: number): Scene {
  const blink = sum([52, 260, 470, DONE + 100].map((at) => pulse(at, 4, 5)));
  return n.extrude_3d({
    geometry: n.shape_2d({
      geometry_kind: "ellipse",
      width: 13,
      height: 20,
      position: [-6.5, -10],
    }),
    depth: 0.02,
    material: n.material_3d({ color: "#9DF3FF", unlit: true }),
    position: [x, 1.2, 0.335],
    scale: vec3(1, blink.mul(-0.88).add(1), 1),
  });
}

/** An arm hanging from the shoulder at `side`, which swings up and out as `arms` rises. */
function arm(side: 1 | -1): Scene {
  return n.merge_3d({
    position: [side * 0.37, 0.82, 0],
    rotation: vec3(arms.mul(-25), 0, arms.mul(128).add(14).mul(side)),
    objects: [
      cylinder([0.12, 0.36, 0.12], [0, -0.18, 0], matt(STEEL)),
      sphere([0.2, 0.2, 0.2], [0, -0.4, 0], matt(WHITE)),
    ],
  });
}

const leg = (side: 1 | -1): Scene =>
  group(
    cylinder([0.14, 0.3, 0.14], [side * 0.17, 0.24, 0], matt(STEEL)),
    sphere([0.29, 0.2, 0.4], [side * 0.17, 0.1, 0.05], matt(WHITE)),
  );

/** The robot standing at the origin, facing +Z. */
function body(): Scene {
  const glow = unshaded(lamp());
  const turn = frame.mul((2 * Math.PI) / FRAMES);
  const head = n.merge_3d({
    rotation: vec3(0, sin(turn.mul(9)).mul(4.2), cos(turn.mul(6)).mul(1.6)),
    objects: [
      block([0.92, 0.66, 0.62], 0.2, [0, 1.2, 0], WHITE),
      block([0.72, 0.42, 0.06], 0.16, [0, 1.2, 0.3], INK),
      eye(-0.16),
      eye(0.16),
      ...([-1, 1] as const).map((side) =>
        cylinder([0.26, 0.12, 0.26], [side * 0.49, 1.2, 0], matt(STEEL), [0, 0, 90]),
      ),
      cylinder([0.05, 0.28, 0.05], [0, 1.64, 0], matt(STEEL)),
      sphere([0.23, 0.23, 0.23], [0, 1.84, 0], glow),
    ],
  });
  return group(
    leg(-1),
    leg(1),
    block([0.66, 0.56, 0.5], 0.16, [0, 0.61, 0], WHITE),
    cylinder([0.22, 0.05, 0.22], [0, 0.64, 0.25], glow, [90, 0, 0]),
    arm(-1),
    arm(1),
    head,
  );
}

/** The robot on its way: turned along the track, squashing into its jumps, over once in the last. */
export function robot(): Scene {
  const squash = vec3(crouch.mul(0.55).add(1), crouch.mul(-1).add(1), crouch.mul(0.55).add(1));
  const lean = sum(JUMPS.map((jump) => pulse(jump.at, 12, jump.frames - 12))).mul(9);
  const flip = tween(0, 360, ENCORE.at + 6, ENCORE.frames - 12, ease.inOutSine);
  const standing = n.merge_3d({ scale: squash, position: vec3(0, cheer, 0), objects: [body()] });
  const turned = n.merge_3d({
    position: [0, MIDDLE, 0],
    rotation: vec3(lean.add(flip), 0, 0),
    objects: [n.merge_3d({ position: [0, -MIDDLE, 0], objects: [standing] })],
  });
  // It turns to the camera for its cheer, and back along the track for the last jump.
  const facing = tween(0, -30, DONE + 8, 22, ease.inOutSine).add(
    tween(0, 30, ENCORE.at - 24, 20, ease.inOutSine),
  );
  return n.merge_3d({
    position: feet(),
    rotation: vec3(0, facing.add(HEADING), 0),
    objects: [turned],
  });
}
