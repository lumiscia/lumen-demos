import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { during, flat, group, matt, pulse, sum, type Scene } from "../lib/nodes.js";
import { cylinder } from "../lib/solids.js";
import { FLOOR, PRESS, trackAt } from "../layout.js";
import { TOTAL, colourAt, type Colour } from "../puzzle.js";
import { INK, MONO, RAINBOW, WHITE } from "../theme.js";
import { CUES, ENCORE, JUMPS } from "../timing.js";

/** The waypoints the camera sees in a loop. */
const FIRST = -8;
const LAST = 27;

/** The bottom of a waypoint's drum, and how wide it is. */
const BASE = 0.14;
const WIDTH = 1.12;

/** A drum of `colour` with its letter on top. */
const drum = (colour: Colour): Scene =>
  group(
    cylinder([WIDTH, FLOOR - BASE, WIDTH], [0, (BASE + FLOOR) / 2, 0], matt(RAINBOW[colour].side)),
    cylinder([WIDTH * 0.93, 0.05, WIDTH * 0.93], [0, FLOOR, 0], flat(RAINBOW[colour].face)),
    n.text_3d({
      content: colour,
      font_family: MONO,
      font_weight: 700,
      font_size: 0.62,
      depth: 0.03,
      position: [0, FLOOR + 0.035, 0],
      rotation: [-90, 0, 0],
      material: flat(INK),
    }),
  );

const DRUMS: Readonly<Record<Colour, Scene>> = {
  r: drum("r"),
  o: drum("o"),
  y: drum("y"),
  g: drum("g"),
  b: drum("b"),
  v: drum("v"),
};

/** A waypoint, pressed down as the robot leaves it, passes over it or lands on it. */
function waypoint(i: number): Scene {
  const presses = JUMPS.filter((jump) => i >= jump.from && i <= jump.to).map((jump) => {
    const at = jump.at + (jump.frames * (i - jump.from)) / (jump.to - jump.from);
    return i === jump.to ? pulse(at, 5, 24).mul(PRESS) : pulse(at - 5, 5, 24).mul(0.07);
  });
  const [x, z] = trackAt(i);
  return n.merge_3d({
    position: presses.length > 0 ? e.vec3(x, sum(presses).mul(-1), z) : [x, 0, z],
    objects: [DRUMS[colourAt(i)]],
  });
}

/** Each waypoint's index, from 0 to the end, standing at its foot. */
function index(i: number): Scene {
  const [x, z] = trackAt(i);
  const shown = e
    .tween(0, 1, 6 + i * 2, 20, "out_back")
    .mul(e.tween(1, 0, ENCORE.at + i, 16, "in_cubic"));
  return n.text_3d({
    content: String(i),
    font_family: MONO,
    font_weight: 600,
    font_size: 0.32,
    depth: 0.03,
    position: [x, 0.2, z + 0.86],
    rotation: [-50, 0, 0],
    scale: e.vec3(shown, shown, shown),
    material: flat(WHITE),
  });
}

/** A ring that closes on the waypoint a letter picks out, and opens away as the robot lands on it. */
function targets(): Scene[] {
  return CUES.map((cue) => {
    const [x, z] = trackAt(cue.to);
    const size = e
      .tween(2.2, 1, cue.read, 24, "out_back")
      .add(e.tween(0, 0.7, cue.land, 20, "out_cubic"));
    return during(
      cue.read,
      cue.land + 20,
      n.shape_3d({
        shape: "torus",
        size: [1.5, 0.09, 1.5],
        position: [x, 0.16, z],
        scale: e.vec3(size, 1, size),
        material: n.material_3d({
          color: RAINBOW[cue.letter].face,
          unlit: true,
          opacity: e.tween(0, 1, cue.read, 10).mul(e.tween(1, 0, cue.land, 20)),
        }),
      }),
    );
  });
}

/** The waypoints, their indices, and the ring round the one each letter picks out. */
export const strip = (): Scene =>
  group(
    ...Array.from({ length: LAST - FIRST + 1 }, (_, i) => waypoint(FIRST + i)),
    during(0, ENCORE.land, ...Array.from({ length: TOTAL + 1 }, (_, i) => index(i))),
    ...targets(),
  );
