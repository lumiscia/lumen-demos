import { ease, frame, key, keyframes, nodes as n, tween, vec2 } from "@lumiscia/lumen-sdk";

import { pulse, stack, sum, type Raster } from "../lib/nodes.js";
import { TOTAL } from "../puzzle.js";
import { H, MONO, RAINBOW, SANS, W, WHITE } from "../theme.js";
import { CUES, DONE, ENCORE } from "../timing.js";

const LEFT = 96;
const SMALL = { font_family: SANS, font_size: 28, color: WHITE, opacity: 0.92 } as const;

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
    ...SMALL,
    position: [LEFT, 130],
  }),
  n.text({
    content: "each letter hops to the next waypoint of its colour",
    ...SMALL,
    position: [LEFT, 172],
  }),
];

/** The number `value` from frame `at`. */
const tick = (at: number, value: number) => key(at, String(value));

/** The counter's changes: up one as each waypoint goes by, and back to 0 for the loop. */
const TICKS = [
  ...CUES.flatMap((cue) =>
    Array.from({ length: cue.distance }, (_, k) =>
      tick(Math.round(cue.at + (cue.frames * (k + 1)) / cue.distance), cue.from + k + 1),
    ),
  ),
  ...Array.from({ length: TOTAL }, (_, k) => tick(ENCORE.at + 6 + k * 3, TOTAL - 1 - k)),
];

function counter(): Raster[] {
  const kick = sum(CUES.map((cue) => pulse(cue.land, 4, 18)));
  const swell = tween(0, 1, DONE + 6, 30, ease.outBack).mul(
    tween(1, 0, ENCORE.at - 10, 26, ease.inOutCubic),
  );
  return [
    n.text({
      content: "distance",
      ...SMALL,
      alignment_horizontal: "right",
      position: [W - LEFT, 84],
    }),
    n.text({
      content: keyframes(frame, "hold", tick(0, 0), ...TICKS),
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
const LETTERS = { y: H - 92, size: 68 } as const;
const slotX = (i: number): number => W / 2 + (i - (CUES.length - 1) / 2) * SLOT;

/** The program's letters along the foot of the frame, each lighting up as it is run. */
function program(): Raster[] {
  const back = tween(1, 0, ENCORE.at + 8, 30, ease.inOutSine);
  return CUES.flatMap((cue, i) => {
    const lift = pulse(cue.read, 12, cue.land - cue.read);
    return [
      n.text({
        content: cue.letter,
        font_family: MONO,
        font_weight: 600,
        font_size: lift.mul(22).add(LETTERS.size),
        color: RAINBOW[cue.letter].face,
        alignment_horizontal: "center",
        alignment_vertical: "baseline",
        opacity: tween(0, 1, cue.read, 10).mul(back).mul(0.4).add(0.6),
        position: vec2(slotX(i), lift.mul(-6).add(LETTERS.y)),
      }),
      n.text({
        content: `+${cue.distance}`,
        font_family: MONO,
        font_weight: 500,
        font_size: 40,
        color: WHITE,
        alignment_horizontal: "center",
        alignment_vertical: "baseline",
        opacity: tween(0, 1, cue.land, 8).mul(back),
        position: vec2(
          slotX(i),
          tween(LETTERS.y + 68, LETTERS.y + 52, cue.land, 16, ease.outCubic),
        ),
      }),
    ];
  });
}

/** The credit, up with the finished total. */
const credit = (): Raster =>
  n.text({
    content: "rendered with lumiscia",
    ...SMALL,
    alignment_horizontal: "right",
    opacity: tween(0, 0.85, DONE + 34, 16).mul(tween(1, 0, ENCORE.at + 10, 20)),
    alignment_vertical: "baseline",
    position: [W - LEFT, LETTERS.y + 52],
  });

export const hud = (): Raster => stack(...heading(), ...counter(), ...program(), credit());
