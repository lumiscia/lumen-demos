import { actor } from "../components/actor.js";
import { WHEAT_SUNRISE } from "../components/footage.js";
import type { Drawing, Raster } from "../components/nodes.js";
import { shot } from "../components/shot.js";
import { emu } from "../figures/emu.js";
import { ALERT, emuIdle, PECK, toward } from "../figures/emu-moves.js";
import { ramp } from "../lib/motion.js";
import type { Pt } from "../lib/vec.js";
import { cue, CUTS } from "../script.js";

const FROM = CUTS.flock;
const TO = CUTS.army;
/** The horizon on the canvas: a figure's scale grows with its distance below it. */
const HORIZON = 381;
const depth = (y: number) => (y - HORIZON) * 0.00081;

interface Bird {
  readonly at: Pt;
  readonly faceLeft: boolean;
  readonly seed: number;
  readonly blinks: readonly number[];
  /** Frames each peck starts going down on. */
  readonly pecks: readonly number[];
}

/** Back to front. */
const BIRDS: readonly Bird[] = [
  { at: [820, 830], faceLeft: true, seed: 1, blinks: [30], pecks: [8, 34] },
  { at: [230, 870], faceLeft: false, seed: 2, blinks: [44], pecks: [20] },
  { at: [560, 960], faceLeft: false, seed: 3, blinks: [70], pecks: [0, 26] },
  { at: [880, 1560], faceLeft: true, seed: 4, blinks: [18, 84], pecks: [] },
  { at: [250, 1640], faceLeft: false, seed: 5, blinks: [40], pecks: [] },
];

/** On "war" every head snaps up, a frame apart; by "emus" they have their game faces on. */
const ALERT_AT = cue("war");
const GLARE_AT = cue("emus");

/** An emu pecking about in the wheat until the word "war". */
function bird(b: Bird): Drawing {
  return actor({
    from: FROM,
    to: TO,
    faceLeft: b.faceLeft,
    shadow: { width: 300, dx: 10 },
    place: (f) => {
      const peck = b.pecks.reduce(
        (down, at) => Math.max(down, ramp(f, at, 6) - ramp(f, at + 12, 8)),
        0,
      );
      const pecking = toward(emuIdle(f, b.seed, b.blinks), PECK, peck);
      const alert = toward(pecking, ALERT, ramp(f, ALERT_AT + b.seed, 5));
      const pose = { ...alert, mood: alert.mood + ramp(f, GLARE_AT, 4) * 1.4 };
      return { at: b.at, scale: depth(b.at[1]), parts: emu(pose) };
    },
  });
}

/** A flock in a wheat field at sunrise. */
export function flock(): Raster {
  return shot({
    from: FROM,
    to: TO,
    plate: { clip: WHEAT_SUNRISE, second: 0.4, zoom: 1, focus: [740, 360], warmth: 0.15 },
    figures: BIRDS.map(bird),
    push: { pivot: [540, 1150], zoom: [1, 1.07] },
  });
}
