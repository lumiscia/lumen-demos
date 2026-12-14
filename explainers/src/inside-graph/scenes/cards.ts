import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { heroSquare, paper, words } from "../components/artwork.js";
import { card, cardTrack, iconPose } from "../components/card.js";
import { nodes, passOrder } from "../lib/layout.js";
import type { NodeName } from "../lib/layout.js";
import { blip } from "../lib/motion.js";
import { executions } from "../lib/schedule.js";
import { beats } from "../timing.js";

const accents = {
  shape: palette.orange,
  text: palette.ink,
  merge: palette.blue,
  output: palette.lime,
} as const;

/** Moments each card's own part of the frame arrives in its icon. */
const arrivals = { shape: beats.land, text: beats.land, merge: 7.45, output: 11.7 } as const;

/** What a card's icon shows: the part of the frame its node produces. */
function iconParts(name: NodeName, index: number): Drawing[] {
  const track = cardTrack(name);
  const pose = iconPose(track);
  const submitted = e.tween(1, 0, e.sec(beats.submit), e.sec(0.3), "in_cubic");
  const shown = between(e.sec(arrivals[name]), e.sec(beats.bar)).mul(submitted);
  const whole = name === "merge" || name === "output";
  const sheet = between(e.sec(track.open), e.sec(beats.bar))
    .mul(e.tween(0, 1, e.sec(track.open + 0.2), e.sec(0.2), "out_cubic"))
    .mul(submitted);
  // Each pass's work: twelve cells that pop in, then pulse each time the pass executes.
  const runs = executions(index);
  const cells = Array.from({ length: 12 }, (_, cell) => {
    const start = beats.extend + 0.45 + index * 0.1 + cell * 0.035;
    const pop = e.tween(0, 1, e.sec(start), e.sec(0.25), "out_back");
    return rect(
      {
        position: e.vec2(plus(track.x, 420 + cell * 30), plus(track.y, 38)),
        width: 20,
        height: 20,
        anchor: [10, 10],
        scale: e.vec2(pop, pop),
      },
      {
        fill: cell % 4 === 0 ? palette.orange : palette.ink,
        opacity: times(
          between(e.sec(start), e.sec(beats.bar)),
          submitted,
          plus(0.35, ...runs.map((at) => blip(at + cell * 0.012, 0.32, 0.65))),
        ),
      },
    );
  });
  return [
    ...(whole ? [paper(pose, sheet, false)] : []),
    ...(name === "shape" ? [] : [words(pose, { opacity: shown })]),
    ...(name === "text"
      ? []
      : [
          heroSquare(pose, {
            opacity: shown,
            grow: name === "merge" ? e.tween(0, 1, e.sec(7.45), e.sec(0.35), "out_back") : 1,
          }),
        ]),
    ...cells,
  ];
}

/** Graph cards, which become plan passes and finally slices of one command buffer. */
export function cards(): Drawing[] {
  return passOrder.flatMap((name, index) => [
    ...card(cardTrack(name), nodes[name].title, accents[name]),
    ...iconParts(name, index),
  ]);
}
