import { ease, frame, key, keyframes, nodes as n, tween, vec2 } from "@lumiscia/lumen-sdk";

import { pulse, stack, type Raster } from "../lib/nodes.js";
import { TOTAL } from "../puzzle.js";
import { H, MONO, RAINBOW, SANS, W, WHITE } from "../theme.js";
import { CUES, DONE, ENCORE } from "../timing.js";

const LEFT = 96;

/** The day's title and the puzzle in a line, which stay up all loop. */
const heading = (): Raster[] => [
  n.text({
    content: "advent of code 2026, day 2",
    font_family: SANS,
    font_weight: 500,
    font_size: 32,
    color: WHITE,
    position: [LEFT, 84],
  }),
  n.text({
    content: "fulminating farmland",
    font_family: SANS,
    font_size: 28,
    color: WHITE,
    opacity: 0.72,
    position: [LEFT, 130],
  }),
  n.text({
    content: "each letter hops to the next waypoint of its colour",
    font_family: SANS,
    font_size: 28,
    color: WHITE,
    opacity: 0.72,
    position: [LEFT, 172],
  }),
];

/** The frames the counter changes on: up one as each waypoint goes by, and back to 0 for the loop. */
const ticks: readonly (readonly [number, string])[] = [
  [0, "0"],
  ...CUES.flatMap((cue) =>
    Array.from({ length: cue.hop.distance }, (_, k): [number, string] => [
      Math.round(cue.at + (cue.frames * (k + 1)) / cue.hop.distance),
      String(cue.from + k + 1),
    ]),
  ),
  ...Array.from({ length: TOTAL }, (_, k): [number, string] => [
    ENCORE.at + 6 + k * 3,
    String(TOTAL - 1 - k),
  ]),
];

function counter(): Raster[] {
  const [first, ...rest] = ticks.map(([at, value]) => key(at, value));
  if (!first) throw new Error("The counter needs a value.");
  const kick = CUES.map((cue) => pulse(cue.land, 4, 18)).reduce((total, k) => total.add(k));
  const swell = tween(0, 1, DONE + 6, 30, ease.outBack).mul(
    tween(1, 0, ENCORE.at - 10, 26, ease.inOutCubic),
  );
  return [
    n.text({
      content: "distance",
      font_family: SANS,
      font_size: 28,
      color: WHITE,
      opacity: 0.72,
      alignment_horizontal: "right",
      position: [W - LEFT, 84],
    }),
    n.text({
      content: keyframes(frame, "hold", first, ...rest),
      font_family: MONO,
      font_weight: 600,
      font_size: kick.mul(10).add(swell.mul(56)).add(128),
      color: WHITE,
      alignment_horizontal: "right",
      alignment_vertical: "top",
      position: [W - LEFT, 112],
    }),
  ];
}

const SLOT = 132;
const LETTERS = { y: H - 128, size: 76 } as const;
const slotX = (i: number): number => W / 2 + (i - (CUES.length - 1) / 2) * SLOT;

/** The program's letters along the foot of the frame, each lighting up as it is run. */
function program(): Raster[] {
  const back = tween(1, 0, ENCORE.at + 8, 30, ease.inOutSine);
  return CUES.flatMap((cue, i) => {
    const tone = RAINBOW[cue.hop.letter].face;
    const lit = tween(0, 1, cue.read, 10).mul(back);
    const lift = pulse(cue.read, 12, cue.land - cue.read);
    return [
      n.text({
        content: cue.hop.letter,
        font_family: MONO,
        font_weight: 600,
        font_size: lift.mul(22).add(LETTERS.size),
        color: tone,
        alignment_horizontal: "center",
        alignment_vertical: "baseline",
        opacity: lit.mul(0.55).add(0.45),
        position: vec2(slotX(i), lift.mul(-6).add(LETTERS.y)),
      }),
      n.text({
        content: `+${cue.hop.distance}`,
        font_family: MONO,
        font_weight: 500,
        font_size: 40,
        color: WHITE,
        alignment_horizontal: "center",
        alignment_vertical: "baseline",
        opacity: tween(0, 1, cue.land, 8).mul(back),
        position: vec2(
          slotX(i),
          tween(LETTERS.y + 80, LETTERS.y + 62, cue.land, 16, ease.outCubic),
        ),
      }),
    ];
  });
}

/** The credit, up with the finished total. */
const credit = (): Raster =>
  n.text({
    content: "rendered with lumiscia",
    font_family: SANS,
    font_size: 28,
    color: WHITE,
    alignment_horizontal: "right",
    opacity: tween(0, 0.85, DONE + 34, 16).mul(tween(1, 0, ENCORE.at + 10, 20)),
    alignment_vertical: "baseline",
    position: [W - LEFT, LETTERS.y + 62],
  });

export const hud = (): Raster => stack(...heading(), ...counter(), ...program(), credit());
