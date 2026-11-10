import type { Composition } from "@lumiscia/lumen-shared";
import { fonts } from "../../src/shared/design/palette.js";
import { beats, stage } from "../timing.js";
import type { FlightPose } from "../type/flight.js";
import { orbit, word } from "../type/word.js";

export const goStop = [1178, 793] as const;

/** Swings in around the stage centre, goes round once, and collapses into it. */
function orbiting(x: number, y: number, start: number, swing: number): FlightPose[] {
  return [
    [start, x, y, 1, swing],
    [start + 15, x, y, 1, -swing * 0.07],
    [start + 24, x, y, 1, 0],
    [beats.spin, x, y, 1, 0],
    [beats.collapse, x, y, 1, 360],
    [beats.collapse + 12, x, y, 0.02, 360],
  ];
}

export function round(composition: Composition) {
  const words = [
    { content: "Round", size: 440, rest: [500, 80], start: beats.round + 2, swing: -110 },
    {
      content: "we",
      size: 170,
      rest: [468, 610],
      start: beats.round + 10,
      swing: 120,
      family: fonts.sans,
      weight: 550,
    },
    { content: "go", size: 440, rest: [780, 400], start: beats.round + 14, swing: 95 },
  ] as const;
  return words.map(({ rest, start, swing, ...type }) =>
    word(composition, {
      ...type,
      tracking: -8,
      poses: orbiting(rest[0], rest[1], start, swing),
      anchor: orbit(rest, stage.center),
    }),
  );
}
