import {
  cos,
  ease,
  instance,
  nodes as n,
  sin,
  tween,
  vec3,
  frame,
  type HexColor,
} from "@lumiscia/lumen-sdk";

import { during, flat, group, pulse, type Material, type Scene } from "../lib/nodes.js";
import { FLOOR, trackAt } from "../layout.js";
import { MONO, RAINBOW, WHITE } from "../theme.js";
import { CUES, ENCORE, JUMPS, type Cue, type Jump } from "../timing.js";
import { colourAt } from "../puzzle.js";

/** Beads left along a hop: this many for each waypoint it covers. */
const BEADS = 7;

/** A surface that shows its exact colour and casts no shadow. */
const unshaded = (color: HexColor): Material =>
  n.material_3d({ color, unlit: true, cast_shadows: false });

/** The arc of a hop, left behind as a string of beads that goes again with the last jump. */
function arc(cue: Cue, order: number): Scene {
  const [x, z] = trackAt(cue.from);
  const [x1, z1] = trackAt(cue.to);
  const count = cue.hop.distance * BEADS;
  const u = instance.add(0.5).div(count);
  const at = u.mul(cue.frames).add(cue.at + 3);
  const gone = ENCORE.at + order * 6;
  const size = frame
    .sub(at)
    .div(8)
    .clamp(0, 1)
    .mul(tween(1, 0, gone, 18, ease.inCubic));
  return during(
    cue.at,
    gone + 18,
    n.instance_3d({
      count,
      position: vec3(
        u.mul(x1 - x).add(x),
        u
          .mul(u.mul(-1).add(1))
          .mul(4 * cue.height)
          .add(FLOOR + 0.12),
        u.mul(z1 - z).add(z),
      ),
      scale: vec3(size, size, size),
      scene: n.shape_3d({
        shape: "sphere",
        size: [0.15, 0.15, 0.15],
        material: unshaded(RAINBOW[cue.hop.letter].face),
      }),
    }),
  );
}

/** The distance of a hop, over its arc and close to where the robot lands. */
function label(cue: Cue, order: number): Scene {
  const short = Math.min(cue.hop.distance / 2, 1.3);
  const [x, z] = trackAt(cue.to - short);
  const left = short / cue.hop.distance;
  const y = FLOOR + 4 * cue.height * left * (1 - left);
  const gone = ENCORE.at + order * 6;
  const shown = tween(0, 1, cue.land - 4, 18, ease.outBack).mul(
    tween(1, 0, gone, 18, ease.inCubic),
  );
  return during(
    cue.land - 4,
    gone + 18,
    n.text_3d({
      content: `+${cue.hop.distance}`,
      font_family: MONO,
      font_weight: 700,
      font_size: 0.58,
      depth: 0.16,
      position: [x, y + 0.6, z],
      rotation: [-12, 10, 0],
      scale: vec3(shown, shown, shown),
      material: unshaded(WHITE),
      side_material: unshaded(RAINBOW[cue.hop.letter].side),
    }),
  );
}

const PUFFS = 10;

/** A ring of puffs thrown out where a jump lands. */
function puffs(jump: Jump): Scene {
  const land = jump.at + jump.frames;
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
      scene: n.shape_3d({
        shape: "sphere",
        size: [0.22, 0.22, 0.22],
        material: flat(RAINBOW[colourAt(jump.to)].face),
      }),
    }),
  );
}

/** Everything the hops leave behind: their arcs, their distances and the puffs they land in. */
export const trail = (): Scene => group(...CUES.map(arc), ...CUES.map(label), ...JUMPS.map(puffs));
