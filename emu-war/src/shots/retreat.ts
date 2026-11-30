import { blend, soldierTrudge } from "../cast.js";
import { EMU_STAND, emu, type EmuPose } from "../emu.js";
import { HEATH, plate, push } from "../footage.js";
import { actor, blink, mix, ramp, stack, type Layer, type Pt } from "../ink.js";
import { CUTS, WORDS } from "../script.js";
import { soldier } from "../soldier.js";

const FROM = CUTS.retreat;
const TO = CUTS.end;
const WON_AT = WORDS.find((w) => w.text === "won.")!.at;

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
const PUFFED: EmuPose = {
  ...PROUD,
  body: [-4, -300],
  tilt: -16,
  head: [100, -605],
  nod: -14,
  lid: 0.55,
};

/** The soldier trudges off down the path toward the horizon, shrinking as he goes. */
const PATH: readonly Pt[] = [
  [110, 1720],
  [235, 1235],
];

export function retreat(): Layer {
  const heath = plate({
    clip: HEATH,
    from: 0,
    zoom: 1.3,
    focus: [0, 700],
    warmth: 0.6,
    saturation: 1.1,
  });
  const proud = actor({
    from: FROM,
    to: TO,
    flip: true,
    shadow: { width: 300, dx: -10 },
    pose: (f) => {
      const sway = Math.sin(((f - FROM) / 50) * Math.PI * 2);
      const pose = blend(PROUD, PUFFED, ramp(f, WON_AT, 6));
      return {
        at: [700, 1900],
        scale: 1.6,
        parts: emu({
          ...pose,
          head: [pose.head[0] + sway * 6, pose.head[1]],
          blink: blink(f, [262, 340]),
        }),
      };
    },
  });
  const man = actor({
    from: FROM,
    to: TO,
    flip: true,
    shadow: { width: 210 },
    pose: (f) => {
      const t = (f - FROM) / (TO - FROM);
      const at = mix(PATH[0]!, PATH[1]!, t);
      return { at, scale: 0.75 * (1 - t) + 0.2 * t, parts: soldier(soldierTrudge(f, 30, 70)) };
    },
  });
  return push(stack(heath, man, proud), FROM, TO, [660, 1000], [1, 1.12]);
}
