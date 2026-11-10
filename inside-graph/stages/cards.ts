import { palette } from "../../src/shared/design/palette.js";
import { appear, blip, disappear, gate, move, product, sum, vector } from "../clock.js";
import { paper, square, words } from "../frame/artwork.js";
import type { Drawing } from "../graph/drawing.js";
import { card, cardTrack, iconPose } from "../components/card.js";
import { nodes, passOrder } from "../layout.js";
import { times } from "../timeline.js";
import { executions } from "./plan.js";

const accents = {
  shape: palette.orange,
  text: palette.ink,
  merge: palette.blue,
  output: palette.lime,
} as const;

/** Moments each card's own part of the frame arrives in its icon. */
const arrivals = { shape: times.land, text: times.land, merge: 7.45, output: 11.7 } as const;

/** Graph cards, which become plan passes and finally slices of one command buffer. */
export function cards(draw: Drawing): void {
  for (const [index, name] of passOrder.entries()) {
    const track = cardTrack(name);
    card(draw, track, nodes[name].title, accents[name]);
    const pose = iconPose(track);
    const shown = product(
      gate(arrivals[name], times.bar),
      disappear(times.submit, times.submit + 0.3),
    );
    if (name === "merge" || name === "output")
      paper(
        draw,
        pose,
        product(
          gate(track.open, times.bar),
          appear(track.open + 0.2, track.open + 0.4),
          disappear(times.submit, times.submit + 0.3),
        ),
        false,
      );
    if (name !== "shape") words(draw, pose, { opacity: shown });
    if (name !== "text")
      square(draw, pose, {
        opacity: shown,
        grow: name === "merge" ? move(0, 1, 7.45, 7.8, "out_back") : 1,
      });

    const row = executions(index);
    for (let cell = 0; cell < 12; cell++) {
      const start = times.extend + 0.45 + index * 0.1 + cell * 0.035;
      draw.shape({
        position: vector(sum(track.x, 420 + cell * 30), sum(track.y, 38)),
        width: 20,
        height: 20,
        fill_paint: cell % 4 === 0 ? palette.orange : palette.ink,
        anchor: [10, 10],
        scale: vector(
          move(0, 1, start, start + 0.25, "out_back"),
          move(0, 1, start, start + 0.25, "out_back"),
        ),
        opacity: product(
          gate(start, times.bar),
          disappear(times.submit, times.submit + 0.3),
          sum(0.35, ...row.map((at) => blip(at + cell * 0.012, 0.32, 0.65))),
        ),
      });
    }
  }
}
