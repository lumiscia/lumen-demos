import {
  cos,
  ease,
  instance,
  nodes as n,
  sin,
  tween,
  vec3,
  frame,
  type Expr,
} from "@lumiscia/lumen-sdk";

import { arcHeight, during, flat, group, pulse, unshaded, type Scene } from "../lib/nodes.js";
import { sphere } from "../lib/solids.js";
import { FLOOR, trackAt } from "../layout.js";
import { MONO, RAINBOW, WHITE } from "../theme.js";
import { CUES, ENCORE, JUMPS, type Cue, type Jump } from "../timing.js";
import { colourAt } from "../puzzle.js";

/** Beads left along a hop: this many for each waypoint it covers. */
const BEADS = 7;

/** How much of a hop's trail is left: the trails go one by one with the last jump. */
const gone = (order: number): number => ENCORE.at + order * 6;
const left = (order: number): Expr<number> => tween(1, 0, gone(order), 18, ease.inCubic);

/** The arc of a hop, left behind as a string of beads that goes again with the last jump. */
function arc(cue: Cue, order: number): Scene {
  const [x, z] = trackAt(cue.from);
  const [x1, z1] = trackAt(cue.to);
  const count = cue.distance * BEADS;
  const u = instance.add(0.5).div(count);
  const at = u.mul(cue.frames).add(cue.at + 3);
  const size = frame.sub(at).div(8).clamp(0, 1).mul(left(order));
  return during(
    cue.at,
    gone(order) + 18,
    n.instance_3d({
      count,
      position: vec3(
        u.mul(x1 - x).add(x),
        arcHeight(u, cue.height).add(FLOOR + 0.12),
        u.mul(z1 - z).add(z),
      ),
      scale: vec3(size, size, size),
      scene: sphere([0.15, 0.15, 0.15], [0, 0, 0], unshaded(RAINBOW[cue.letter].face)),
    }),
  );
}

/** The distance of a hop, over its arc and close to where the robot lands. */
function label(cue: Cue, order: number): Scene {
  const short = Math.min(cue.distance / 2, 1.3);
  const [x, z] = trackAt(cue.to - short);
  const rest = short / cue.distance;
  const y = FLOOR + 4 * cue.height * rest * (1 - rest);
  const shown = tween(0, 1, cue.land - 4, 18, ease.outBack).mul(left(order));
  return during(
    cue.land - 4,
    gone(order) + 18,
    n.text_3d({
      content: `+${cue.distance}`,
      font_family: MONO,
      font_weight: 700,
      font_size: 0.58,
      depth: 0.16,
      position: [x, y + 0.6, z],
      rotation: [-12, 10, 0],
      scale: vec3(shown, shown, shown),
      material: unshaded(WHITE),
      side_material: unshaded(RAINBOW[cue.letter].side),
    }),
  );
}

const PUFFS = 10;

/** A ring of puffs thrown out where a jump lands. */
function puffs(jump: Jump): Scene {
  const { land } = jump;
  const [x, z] = trackAt(jump.to);
  const out = tween(0.4, 1.15, land, 24, ease.outCubic);
  const turn = instance.mul((2 * Math.PI) / PUFFS).add(0.3);
  const size = pulse(land, 5, 19);
  return during(
    land,
    land + 24,
    n.instance_3d({
      count: PUFFS,
      position: vec3(
        cos(turn).mul(out).add(x),
        tween(0, 0.28, land, 24, ease.outCubic).add(FLOOR - 0.02),
        sin(turn).mul(out).add(z),
      ),
      scale: vec3(size, size, size),
      scene: sphere([0.22, 0.22, 0.22], [0, 0, 0], flat(RAINBOW[colourAt(jump.to)].face)),
    }),
  );
}

/** Everything the hops leave behind: their arcs, their distances and the puffs they land in. */
export const trail = (): Scene => group(...CUES.map(arc), ...CUES.map(label), ...JUMPS.map(puffs));
