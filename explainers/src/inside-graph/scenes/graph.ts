import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { path, rect, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { block, heroSquare, imprint, paper, words } from "../components/artwork.js";
import { cardTrack, iconPose } from "../components/card.js";
import {
  iconSquare,
  iconX,
  inPort,
  nodeSize,
  nodes,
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
export function graph(): Drawing[] {
  const drawn = wireOrder.map((name, index) =>
    path(
      { data: polyline(wires[name]) },
      {
        stroke: palette.ink,
        width: 3,
        trim: {
          start: e.tween(0, 1, e.sec(beats.compile), e.sec(0.5), "in_cubic"),
          end: e.tween(0, 1, e.sec(beats.wires + index * 0.25), e.sec(0.7), "out_cubic"),
        },
        opacity: between(e.sec(beats.wires), e.sec(beats.compile + 0.6)),
      },
    ),
  );

  const squareRide = along([iconSquare("shape"), ...wires.shape], 6.0, 7.2);
  const textStart = [nodes.text.x + iconX + 33, nodes.text.y + 21 + 26] as const;
  const textRide = along([textStart, ...wires.text], 6.25, 7.45);
  const frameRide = along(
    [outPort("merge"), ...wires.merge.slice(1), [inPort("output")[0] + 60, inPort("output")[1]]],
    7.8,
    8.8,
  );
  const riding: Pose = { x: plus(frameRide.x, -48), y: plus(frameRide.y, -27), scale: 0.1 };
  const ridingShown = between(e.sec(7.8), e.sec(8.8));

  const pulses = wireOrder.flatMap((name, index) =>
    [0, 1, 2].map((pulse) => {
      const start = 9.0 + pulse * 0.5 + index * 0.12;
      const ride = along(wires[name], start, start + 0.8, "linear");
      return block(ride.x, ride.y, 12, {
        angle: 45,
        opacity: between(e.sec(start), e.sec(start + 0.8)),
        color: palette.orange,
      });
    }),
  );

  const handoff = e.tween(
    0,
    1,
    e.sec(beats.compile + 0.1),
    e.sec(11.7 - beats.compile - 0.1),
    "in_out_cubic",
  );
  const sheet = blend(preview, iconPose(cardTrack("output")), handoff);
  const visible = between(e.sec(beats.land), e.sec(11.7));
  const printed = times(visible, e.tween(0, 1, e.sec(8.8), e.sec(0.2), "out_cubic"));

  return [
    ...drawn,
    block(squareRide.x, squareRide.y, 23.2, { opacity: between(e.sec(6.0), e.sec(7.45)) }),
    words(
      { x: plus(textRide.x, -33), y: plus(textRide.y, -26), scale: 0.1 },
      { opacity: between(e.sec(6.25), e.sec(7.45)) },
    ),
    rect(
      {
        position: [nodes.merge.x - 10, nodes.merge.y - 10],
        width: nodeSize.width + 20,
        height: nodeSize.height + 20,
      },
      { stroke: palette.orange, width: 5, opacity: blip(7.45, 0.6) },
    ),
    paper(riding, ridingShown, false),
    words(riding, { opacity: ridingShown }),
    heroSquare(riding, { opacity: ridingShown }),
    ...pulses,
    paper(sheet, visible),
    words(sheet, { opacity: printed, shift: e.tween(-60, 0, e.sec(8.8), e.sec(0.5), "out_cubic") }),
    heroSquare(sheet, {
      opacity: printed,
      grow: e.tween(0, 1, e.sec(8.8), e.sec(0.5), "out_back"),
    }),
    imprint(sheet, { opacity: visible }),
  ];
}
