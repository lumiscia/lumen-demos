import { actor } from "../components/actor.js";
import { WHEAT_SUNRISE } from "../components/footage.js";
import type { Drawing, Raster } from "../components/nodes.js";
import { shot } from "../components/shot.js";
import { blendEmu, emu } from "../figures/emu.js";
import { ALERT, emuIdle, emuRun, toward } from "../figures/emu-moves.js";
import { blendSoldier, soldier, STAND, type SoldierPose } from "../figures/soldier.js";
import { soldierIdle } from "../figures/soldier-moves.js";
import { ramp } from "../lib/motion.js";
import { lerp, mix, type Pt } from "../lib/vec.js";
import { cue, CUTS } from "../script.js";

const FROM = CUTS.scatter;
const TO = CUTS.retreat;
const HORIZON = 381;
const depth = (y: number) => (y - HORIZON) * 0.00138;
/** Just before "scattered" they bolt, each a frame or two apart. */
const BOLT_AT = cue("scattered") - 2;
/** Frames a runner takes to reach the edge of the frame. */
const RUN_FOR = 30;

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

/** An emu that startles, then runs flat out along its line. */
function runner(r: Runner): Drawing {
  const start = BOLT_AT + r.delay;
  return actor({
    from: FROM,
    to: TO,
    faceLeft: r.to[0] < r.from[0],
    shadow: { width: 300, dx: 10 },
    place: (f) => {
      const at = mix(r.from, r.to, Math.max(0, Math.min(1, (f - start) / RUN_FOR)));
      const startled = toward(emuIdle(f, r.seed, [190 + r.seed * 2]), ALERT, ramp(f, start - 8, 4));
      const pose = blendEmu(startled, emuRun(f, 10, 150, r.seed), ramp(f, start - 2, 4));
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
  return [lerp(24, -26, ramp(swing, -0.2, 0.4)), -4];
}

/** The flock bolts in every direction while a soldier clutches his head. */
export function scatter(): Raster {
  const man = actor({
    from: FROM,
    to: TO,
    shadow: { width: 210 },
    place: (f) => {
      const shock = ramp(f, BOLT_AT + 2, 7);
      const pose = blendSoldier(soldierIdle(f, FIRM, [188], 3), DISMAY, shock);
      return {
        at: [270, 1880],
        scale: 2,
        parts: soldier({ ...pose, look: shock > 0.5 ? lookAround(f) : pose.look }),
      };
    },
  });
  return shot({
    from: FROM,
    to: TO,
    plate: { clip: WHEAT_SUNRISE, second: 6, zoom: 1, focus: [740, 360], warmth: 0.15 },
    figures: [...RUNNERS.map(runner), man],
    push: { pivot: [600, 900], zoom: [1.03, 1] },
  });
}
