import { ease, sec, tween } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { paper, square, words } from "../components/artwork.js";
import { card, cardTrack, iconPose } from "../components/card.js";
import { shape } from "../components/ink.js";
import { nodes, passOrder } from "../lib/layout.js";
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

/** Graph cards, which become plan passes and finally slices of one command buffer. */
export function cards() {
  const submitted = tween(1, 0, sec(beats.submit), sec(0.3), ease.inCubic);
  return passOrder.flatMap((name, index) => {
    const track = cardTrack(name);
    const pose = iconPose(track);
    const shown = between(sec(arrivals[name]), sec(beats.bar)).mul(submitted);
    const sheet =
      name === "merge" || name === "output"
        ? paper(
            pose,
            between(sec(track.open), sec(beats.bar))
              .mul(tween(0, 1, sec(track.open + 0.2), sec(0.2), ease.outCubic))
              .mul(submitted),
            false,
          )
        : [];
    const row = executions(index);
    const cells = Array.from({ length: 12 }, (_, cell) => {
      const start = beats.extend + 0.45 + index * 0.1 + cell * 0.035;
      const pop = tween(0, 1, sec(start), sec(0.25), ease.outBack);
      return shape({
        position: point(plus(track.x, 420 + cell * 30), plus(track.y, 38)),
        width: 20,
        height: 20,
        fill_paint: cell % 4 === 0 ? palette.orange : palette.ink,
        anchor: [10, 10],
        scale: point(pop, pop),
        opacity: times(
          between(sec(start), sec(beats.bar)),
          submitted,
          plus(0.35, ...row.map((at) => blip(at + cell * 0.012, 0.32, 0.65))),
        ),
      });
    });
    return [
      ...card(track, nodes[name].title, accents[name]),
      ...sheet,
      ...(name === "shape" ? [] : words(pose, { opacity: shown })),
      ...(name === "text"
        ? []
        : [
            square(pose, {
              opacity: shown,
              grow: name === "merge" ? tween(0, 1, sec(7.45), sec(0.35), ease.outBack) : 1,
            }),
          ]),
      ...cells,
    ];
  });
}
