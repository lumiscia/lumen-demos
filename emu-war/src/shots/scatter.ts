import { ALERT, blend, emuIdle, emuRun, soldierIdle, withPose } from "../cast.js";
import { emu } from "../emu.js";
import { plate, push, WHEAT_SUNRISE } from "../footage.js";
import { actor, blink, lerpN, mix, ramp, stack, type Layer, type Pt } from "../ink.js";
import { CUTS } from "../script.js";
import { soldier, STAND, type SoldierPose } from "../soldier.js";

const FROM = CUTS.scatter;
const TO = CUTS.retreat;
const HORIZON = 381;
const depth = (y: number) => (y - HORIZON) * 0.00138;
/** On "scattered" they bolt, each a frame or two apart. */
const BOLT_AT = 199;

interface Runner {
  readonly from: Pt;
  readonly to: Pt;
  readonly delay: number;
  readonly seed: number;
}

/** Back to front: one heads for the horizon, the rest out of every side of the frame. */
const RUNNERS: readonly Runner[] = [
  { from: [600, 700], to: [740, 520], delay: 3, seed: 1 },
  { from: [800, 760], to: [1400, 640], delay: 0, seed: 2 },
  { from: [380, 720], to: [-320, 640], delay: 1, seed: 3 },
  { from: [700, 860], to: [1360, 1150], delay: 4, seed: 4 },
  { from: [520, 790], to: [-300, 740], delay: 2, seed: 5 },
];
const RUN_FOR = 30;

function runner(r: Runner): Layer {
  const flip = r.to[0] < r.from[0];
  const start = BOLT_AT + r.delay;
  return actor({
    from: FROM,
    to: TO,
    flip,
    shadow: { width: 300, dx: 10 },
    pose: (f) => {
      const t = Math.max(0, Math.min(1, (f - start) / RUN_FOR));
      const at = mix(r.from, r.to, t);
      const running = ramp(f, start - 2, 4);
      const idle = withPose(emuIdle(f, r.seed, [190 + r.seed * 2]), ALERT, ramp(f, start - 8, 4));
      const pose = blend(idle, emuRun(f, 10, 150, r.seed), running);
      return { at, scale: depth(at[1]), parts: emu(pose) };
    },
  });
}

/** He stands firm, then the birds go and his hands go to his head. */
const FIRM: SoldierPose = {
  ...STAND,
  look: [26, -2],
  mood: 1,
  hands: [
    [-56, -186],
    [56, -186],
  ],
  elbows: [1, -1],
};
const DISMAY: SoldierPose = {
  ...STAND,
  lean: -5,
  tilt: -4,
  look: [20, -6],
  mood: -1.2,
  smile: -1,
  hands: [
    [-103, -410],
    [53, -415],
  ],
  elbows: [-1, 1],
};

/** His eyes dart after the birds, left and right. */
function lookAround(f: number): Pt {
  const swing = Math.sin(((f - 212) / 22) * Math.PI * 2);
  return [lerpN(24, -26, ramp(swing, -0.2, 0.4)), -4];
}

export function scatter(): Layer {
  const field = plate({
    clip: WHEAT_SUNRISE,
    from: 6,
    zoom: 1,
    focus: [740, 360],
    warmth: 0.15,
  });
  const at: Pt = [270, 1880];
  const man = actor({
    from: FROM,
    to: TO,
    shadow: { width: 210 },
    pose: (f) => {
      const shock = ramp(f, BOLT_AT + 2, 7);
      const pose = blend(soldierIdle(f, FIRM, [188], 3), DISMAY, shock);
      return {
        at,
        scale: 2,
        parts: soldier({
          ...pose,
          look: shock > 0.5 ? lookAround(f) : pose.look,
          blink: blink(f, [188]),
        }),
      };
    },
  });
  return push(stack(field, ...RUNNERS.map(runner), man), FROM, TO, [600, 900], [1.03, 1.0]);
}
