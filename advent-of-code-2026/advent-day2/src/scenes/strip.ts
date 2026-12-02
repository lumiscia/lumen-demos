import { ease, nodes as n, tween, vec3, type Expr } from "@lumiscia/lumen-sdk";

import { during, flat, group, matt, pulse, type Scene } from "../lib/nodes.js";
import { DRUM, trackAt } from "../layout.js";
import { END, RESTART, STRIP, colourAt, type Colour } from "../puzzle.js";
import { INK, MONO, RAINBOW, WHITE } from "../theme.js";
import { CUES, ENCORE, HOME, JUMPS } from "../timing.js";

/** The waypoints the camera sees in a loop. */
const FIRST = -8;
const LAST = 27;

/** A waypoint of each colour: a drum with its letter on top. */
const drums = new Map<Colour, Scene>(
  STRIP.map((colour) => [
    colour,
    group(
      n.shape_3d({
        shape: "cylinder",
        size: [DRUM.radius * 2, DRUM.height, DRUM.radius * 2],
        position: [0, DRUM.base + DRUM.height / 2, 0],
        material: matt(RAINBOW[colour].side),
      }),
      n.shape_3d({
        shape: "cylinder",
        size: [DRUM.radius * 1.86, 0.05, DRUM.radius * 1.86],
        position: [0, DRUM.base + DRUM.height, 0],
        material: flat(RAINBOW[colour].face),
      }),
      n.text_3d({
        content: colour,
        font_family: MONO,
        font_weight: 700,
        font_size: 0.62,
        depth: 0.03,
        position: [0, DRUM.base + DRUM.height + 0.035, 0.0],
        rotation: [-90, 0, 0],
        material: flat(INK),
      }),
    ),
  ]),
);

/** How far waypoint `i` is pressed down, as the robot leaves it, passes over it or lands on it. */
function pressed(i: number): Expr<number> | undefined {
  const presses = JUMPS.flatMap((jump) => {
    if (i < jump.from || i > jump.to) return [];
    const at = jump.at + (jump.frames * (i - jump.from)) / (jump.to - jump.from);
    const landing = i === jump.to;
    return [pulse(at - (landing ? 0 : 5), 5, 24).mul(landing ? 0.13 : 0.07)];
  });
  return presses.reduce<Expr<number> | undefined>(
    (total, press) => total?.add(press) ?? press,
    undefined,
  );
}

function waypoint(i: number): Scene {
  const drum = drums.get(colourAt(i));
  if (!drum) throw new Error(`No drum for waypoint ${i}.`);
  const [x, z] = trackAt(i);
  const press = pressed(i);
  return n.merge_3d({
    position: press ? vec3(x, press.mul(-1), z) : [x, 0, z],
    objects: [drum],
  });
}

/** Each waypoint's index, from 0 to the end, standing at its foot. */
function index(i: number): Scene {
  const [x, z] = trackAt(i);
  const shown = tween(0, 1, 6 + i * 2, 20, ease.outBack).mul(
    tween(1, 0, ENCORE.at + i, 16, ease.inCubic),
  );
  return n.text_3d({
    content: String(i),
    font_family: MONO,
    font_weight: 600,
    font_size: 0.32,
    depth: 0.03,
    position: [x, 0.2, z + 0.86],
    rotation: [-50, 0, 0],
    scale: vec3(shown, shown, shown),
    material: flat(WHITE),
  });
}

/** A ring that closes on the waypoint a letter picks out, and opens away as the robot lands on it. */
function targets(): Scene[] {
  return CUES.map((cue) => {
    const [x, z] = trackAt(cue.to);
    const size = tween(2.2, 1, cue.read, 24, ease.outBack).add(
      tween(0, 0.7, cue.land, 20, ease.outCubic),
    );
    return during(
      cue.read,
      cue.land + 20,
      n.merge_3d({
        position: [x, 0.16, z],
        scale: vec3(size, 1, size),
        objects: [
          n.shape_3d({
            shape: "torus",
            size: [1.5, 0.09, 1.5],
            material: n.material_3d({
              color: RAINBOW[cue.hop.letter].face,
              unlit: true,
              opacity: tween(0, 1, cue.read, 10).mul(tween(1, 0, cue.land, 20)),
            }),
          }),
        ],
      }),
    );
  });
}

/** The waypoints, their indices, and the ring round the one each letter picks out. */
export const strip = (): Scene =>
  group(
    ...Array.from({ length: LAST - FIRST + 1 }, (_, i) => waypoint(FIRST + i)),
    during(0, HOME, ...Array.from({ length: END + 1 }, (_, i) => index(i))),
    ...targets(),
  );

if (RESTART >= LAST) throw new Error("The strip ends before the loop does.");
