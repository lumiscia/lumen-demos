import { ease, sec, tween } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { block, imprint, paper, square, words } from "../components/artwork.js";
import { cardTrack, iconPose } from "../components/card.js";
import { path, shape } from "../components/ink.js";
import {
  ICON_X,
  iconSquare,
  inPort,
  nodes,
  NODE,
  outPort,
  polyline,
  preview,
  wires,
} from "../lib/layout.js";
import { along, blip } from "../lib/motion.js";
import { blend, type Pose } from "../lib/pose.js";
import { beats } from "../timing.js";

const wireOrder = ["shape", "text", "merge"] as const;

/** Wires draw between ports; the square, the words and then the merged frame ride them. */
export function graph() {
  const drawn = wireOrder.map((name, index) =>
    path({
      data: polyline(wires[name]),
      stroke_paint: palette.ink,
      stroke_width: 3,
      trim_end: tween(0, 1, sec(beats.wires + index * 0.25), sec(0.7), ease.outCubic),
      trim_start: tween(0, 1, sec(beats.compile), sec(0.5), ease.inCubic),
      opacity: between(sec(beats.wires), sec(beats.compile + 0.6)),
    }),
  );

  const squareRide = along([iconSquare("shape"), ...wires.shape], 6.0, 7.2);
  const textStart = [nodes.text.x + ICON_X + 33, nodes.text.y + 21 + 26] as const;
  const textRide = along([textStart, ...wires.text], 6.25, 7.45);
  const frameRide = along(
    [outPort("merge"), ...wires.merge.slice(1), [inPort("output")[0] + 60, inPort("output")[1]]],
    7.8,
    8.8,
  );
  const riding: Pose = { x: plus(frameRide.x, -48), y: plus(frameRide.y, -27), scale: 0.1 };
  const ridingShown = between(sec(7.8), sec(8.8));

  const pulses = wireOrder.flatMap((name, index) =>
    [0, 1, 2].map((pulse) => {
      const start = 9.0 + pulse * 0.5 + index * 0.12;
      const ride = along(wires[name], start, start + 0.8, ease.linear);
      return block(ride.x, ride.y, 12, {
        angle: 45,
        opacity: between(sec(start), sec(start + 0.8)),
        color: palette.orange,
      });
    }),
  );

  const handoff = tween(
    0,
    1,
    sec(beats.compile + 0.1),
    sec(11.7 - beats.compile - 0.1),
    ease.inOutCubic,
  );
  const sheet = blend(preview, iconPose(cardTrack("output")), handoff);
  const visible = between(sec(beats.land), sec(11.7));
  const printed = times(visible, tween(0, 1, sec(8.8), sec(0.2), ease.outCubic));

  return [
    ...drawn,
    block(squareRide.x, squareRide.y, 23.2, { opacity: between(sec(6.0), sec(7.45)) }),
    ...words(
      { x: plus(textRide.x, -33), y: plus(textRide.y, -26), scale: 0.1 },
      { opacity: between(sec(6.25), sec(7.45)) },
    ),
    shape({
      position: [nodes.merge.x - 10, nodes.merge.y - 10],
      width: NODE.width + 20,
      height: NODE.height + 20,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: palette.orange,
      stroke_width: 5,
      opacity: blip(7.45, 0.6),
    }),
    ...paper(riding, ridingShown, false),
    ...words(riding, { opacity: ridingShown }),
    square(riding, { opacity: ridingShown }),
    ...pulses,
    ...paper(sheet, visible),
    ...words(sheet, { opacity: printed, shift: tween(-60, 0, sec(8.8), sec(0.5), ease.outCubic) }),
    square(sheet, { opacity: printed, grow: tween(0, 1, sec(8.8), sec(0.5), ease.outBack) }),
    ...imprint(sheet, { opacity: visible, reveal: 1 }),
  ];
}
