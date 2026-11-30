import { actor } from "../components/actor.js";
import { HEATH } from "../components/footage.js";
import type { Raster } from "../components/nodes.js";
import { shot } from "../components/shot.js";
import { blendEmu, EMU_STAND, emu, type EmuPose } from "../figures/emu.js";
import { soldier } from "../figures/soldier.js";
import { soldierTrudge } from "../figures/soldier-moves.js";
import { blink, ramp, wave } from "../lib/motion.js";
import { lerp, mix, type Pt } from "../lib/vec.js";
import { cue, CUTS } from "../script.js";

const FROM = CUTS.retreat;
const TO = CUTS.end;
const WON_AT = cue("won");

/** Chest out, beak up, lids half down. */
const PROUD: EmuPose = {
  ...EMU_STAND,
  body: [0, -292],
  tilt: -10,
  head: [112, -585],
  nod: -8,
  lid: 0.45,
  mood: 0.3,
  feet: [
    [-26, 0],
    [26, 0],
  ],
};
/** Prouder still, on "won". */
const PUFFED: EmuPose = {
  ...PROUD,
  body: [-4, -300],
  tilt: -16,
  head: [100, -605],
  nod: -14,
  lid: 0.55,
};

/** The soldier's path toward the horizon, from the foreground. */
const PATH: readonly [Pt, Pt] = [
  [110, 1720],
  [235, 1235],
];

/** A smug emu in the foreground as the last soldier trudges off down a path. */
export function retreat(): Raster {
  const victor = actor({
    from: FROM,
    to: TO,
    faceLeft: true,
    shadow: { width: 300, dx: -10 },
    place: (f) => {
      const pose = blendEmu(PROUD, PUFFED, ramp(f, WON_AT, 6));
      const sway = wave(f - FROM, 50) * 6;
      return {
        at: [700, 1900],
        scale: 1.6,
        parts: emu({
          ...pose,
          head: [pose.head[0] + sway, pose.head[1]],
          blink: blink(f, [262, 340]),
        }),
      };
    },
  });
  const loser = actor({
    from: FROM,
    to: TO,
    faceLeft: true,
    shadow: { width: 210 },
    place: (f) => {
      const t = (f - FROM) / (TO - FROM);
      return {
        at: mix(...PATH, t),
        scale: lerp(0.75, 0.2, t),
        parts: soldier(soldierTrudge(f, 30, 70)),
      };
    },
  });
  return shot({
    from: FROM,
    to: TO,
    plate: { clip: HEATH, second: 0, zoom: 1.3, focus: [0, 700], warmth: 0.6, saturation: 1.1 },
    figures: [loser, victor],
    push: { pivot: [660, 1000], zoom: [1, 1.12] },
  });
}
