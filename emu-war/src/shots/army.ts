import { actor } from "../components/actor.js";
import { WHEAT_TRACKS } from "../components/footage.js";
import type { Drawing, Raster } from "../components/nodes.js";
import { shot } from "../components/shot.js";
import { GRIP, lewisGun } from "../figures/lewis-gun.js";
import { STAND, soldier, type SoldierPose } from "../figures/soldier.js";
import { soldierIdle } from "../figures/soldier-moves.js";
import { ramp } from "../lib/motion.js";
import type { Pt } from "../lib/vec.js";
import { cue, CUTS } from "../script.js";

const FROM = CUTS.army;
const TO = CUTS.scatter;
const HORIZON = 506;
const depth = (y: number) => (y - HORIZON) * 0.00123;
/** How far in front of each soldier, in figure units, his gun stands. */
const GUN_AHEAD = 225;

/** On the grip, his other hand on his hip, leaning into it. */
const GUNNER: SoldierPose = {
  ...STAND,
  lean: 10,
  look: [26, 2],
  mood: 1,
  hands: [
    [-58, -186],
    [GUN_AHEAD + GRIP[0], GRIP[1]],
  ],
  elbows: [1, 1],
};

/** Hands on hips, chest out. */
const SERGEANT: SoldierPose = {
  ...STAND,
  lean: -4,
  look: [24, -2],
  mood: 1,
  hands: [
    [-56, -186],
    [58, -186],
  ],
  elbows: [1, -1],
};

/** The sergeant glances at the camera on "two". */
const GLANCE_AT = cue("two");

/** A soldier and his Lewis gun, standing at `at`. */
function crew(at: Pt, pose: (f: number) => SoldierPose): Drawing[] {
  const scale = depth(at[1]);
  const gunAt: Pt = [at[0] + GUN_AHEAD * scale, at[1]];
  return [
    actor({
      from: FROM,
      to: TO,
      shadow: { width: 210 },
      place: (f) => ({ at, scale, parts: soldier(pose(f)) }),
    }),
    actor({
      from: FROM,
      to: TO,
      shadow: { width: 300, dx: 10 },
      place: () => ({ at: gunAt, scale, parts: lewisGun() }),
    }),
  ];
}

/** Two soldiers with machine guns on tripods. */
export function army(): Raster {
  const sergeant = crew([560, 1060], (f) => {
    const turn = ramp(f, GLANCE_AT, 5);
    const pose = soldierIdle(f, SERGEANT, [120, 170], 2);
    return { ...pose, look: [26 - turn * 20, 4 - turn * 4] };
  });
  const gunner = crew([190, 1400], (f) => soldierIdle(f, GUNNER, [108, 158], 1));
  return shot({
    from: FROM,
    to: TO,
    plate: {
      clip: WHEAT_TRACKS,
      second: 2,
      zoom: 1,
      focus: [700, 360],
      exposure: -0.15,
      contrast: 1.3,
      saturation: 1.2,
      warmth: 0.5,
    },
    figures: [...sergeant, ...gunner],
    push: { pivot: [460, 1050], zoom: [1.02, 1.1] },
  });
}
