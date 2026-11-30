import { ALERT, emuIdle, PECK, withPose } from "../cast.js";
import { emu } from "../emu.js";
import { plate, push, WHEAT_SUNRISE } from "../footage.js";
import { actor, ramp, stack, type Layer } from "../ink.js";
import { CUTS } from "../script.js";

const FROM = CUTS.emus;
const TO = CUTS.army;
/** The horizon on the canvas, and how a figure's scale grows with its distance below it. */
const HORIZON = 381;
const depth = (y: number) => (y - HORIZON) * 0.00081;

interface Bird {
  readonly at: readonly [number, number];
  readonly flip: boolean;
  readonly seed: number;
  readonly blinks: readonly number[];
  /** Frames each peck goes down on. */
  readonly pecks: readonly number[];
}

/** Back to front. */
const BIRDS: readonly Bird[] = [
  { at: [820, 830], flip: true, seed: 1, blinks: [30], pecks: [8, 34] },
  { at: [230, 870], flip: false, seed: 2, blinks: [44], pecks: [20] },
  { at: [560, 960], flip: false, seed: 3, blinks: [70], pecks: [0, 26] },
  { at: [880, 1560], flip: true, seed: 4, blinks: [18, 84], pecks: [] },
  { at: [250, 1640], flip: false, seed: 5, blinks: [40], pecks: [] },
];

/** On "war" every head snaps up; by "emus" they have their game faces on. */
const ALERT_AT = 60;
const GLARE_AT = 77;

function bird(b: Bird): Layer {
  return actor({
    from: FROM,
    to: TO,
    flip: b.flip,
    shadow: { width: 300, dx: 10 },
    pose: (f) => {
      const peck = b.pecks.reduce(
        (down, at) => Math.max(down, ramp(f, at, 6) - ramp(f, at + 12, 8)),
        0,
      );
      let pose = withPose(emuIdle(f, b.seed, b.blinks), PECK, peck);
      pose = withPose(pose, ALERT, ramp(f, ALERT_AT + b.seed, 5));
      pose = { ...pose, mood: pose.mood + ramp(f, GLARE_AT, 4) * 1.4 };
      return { at: b.at, scale: depth(b.at[1]), parts: emu(pose) };
    },
  });
}

export function flock(): Layer {
  const field = plate({
    clip: WHEAT_SUNRISE,
    from: 0.4,
    zoom: 1,
    focus: [740, 360],
    warmth: 0.15,
  });
  return push(stack(field, ...BIRDS.map(bird)), FROM, TO, [540, 1150], [1, 1.07]);
}
