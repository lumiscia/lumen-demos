import { soldierIdle } from "../cast.js";
import { GRIP, lewisGun } from "../gun.js";
import { actor, ramp, stack, type Layer, type Pt } from "../ink.js";
import { plate, push, WHEAT_TRACKS } from "../footage.js";
import { CUTS } from "../script.js";
import { soldier, STAND, type SoldierPose } from "../soldier.js";

const FROM = CUTS.army;
const TO = CUTS.scatter;
const HORIZON = 506;
const depth = (y: number) => (y - HORIZON) * 0.00123;
/** How far behind its gun, in figure units, each soldier stands. */
const BEHIND = 225;

/** On the grip, his other hand on his hip, leaning into it. */
const GUNNER: SoldierPose = {
  ...STAND,
  lean: 10,
  look: [26, 2],
  mood: 1,
  hands: [
    [-58, -186],
    [BEHIND + GRIP[0], GRIP[1]],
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
const TWO_AT = 142;

function crew(at: Pt, pose: (f: number) => SoldierPose): Layer[] {
  const scale = depth(at[1]);
  const gun: Pt = [at[0] + BEHIND * scale, at[1]];
  return [
    actor({
      from: FROM,
      to: TO,
      shadow: { width: 210 },
      pose: (f) => ({ at, scale, parts: soldier(pose(f)) }),
    }),
    actor({
      from: FROM,
      to: TO,
      shadow: { width: 300, dx: 10 },
      pose: () => ({ at: gun, scale, parts: lewisGun() }),
    }),
  ];
}

export function army(): Layer {
  const field = plate({
    clip: WHEAT_TRACKS,
    from: 2,
    zoom: 1,
    focus: [700, 360],
    exposure: -0.15,
    contrast: 1.3,
    saturation: 1.2,
    warmth: 0.5,
  });
  const back = crew([560, 1060], (f) => {
    const turn = ramp(f, TWO_AT, 5);
    const base = soldierIdle(f, SERGEANT, [120, 170], 2);
    return { ...base, look: [26 - turn * 20, 4 - turn * 4] };
  });
  const front = crew([190, 1400], (f) => soldierIdle(f, GUNNER, [108, 158], 1));
  return push(stack(field, ...back, ...front), FROM, TO, [460, 1050], [1.02, 1.1]);
}
