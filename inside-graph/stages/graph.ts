import { palette } from "../../src/shared/design/palette.js";
import { along, appear, blip, gate, move, product, sum } from "../clock.js";
import { block, imprint, paper, square, words } from "../frame/artwork.js";
import { polyline } from "../graph/drawing.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { blend } from "../graph/pose.js";
import { cardTrack, iconPose } from "../components/card.js";
import { ICON_X, iconSquare, inPort, nodes, NODE, outPort, preview, wires } from "../layout.js";
import { times } from "../timeline.js";

const wireOrder = ["shape", "text", "merge"] as const;

/** Wires draw between ports; the square, the words and then the merged frame ride them. */
export function graph(draw: Drawing): void {
  for (const [index, name] of wireOrder.entries())
    draw.path({
      data: polyline(wires[name]),
      stroke_paint: palette.ink,
      stroke_width: 3,
      trim_end: appear(times.wires + index * 0.25, times.wires + 0.7 + index * 0.25),
      trim_start: move(0, 1, times.compile, times.compile + 0.5, "in_cubic"),
      opacity: gate(times.wires, times.compile + 0.6),
    });

  const squareRide = along([iconSquare("shape"), ...wires.shape], 6.0, 7.2);
  block(draw, squareRide.x, squareRide.y, 23.2, { opacity: gate(6.0, 7.45) });

  const textStart = [nodes.text.x + ICON_X + 33, nodes.text.y + 21 + 26] as const;
  const textRide = along([textStart, ...wires.text], 6.25, 7.45);
  words(
    draw,
    { x: sum(textRide.x, -33), y: sum(textRide.y, -26), scale: 0.1 },
    { opacity: gate(6.25, 7.45) },
  );

  draw.shape({
    position: [nodes.merge.x - 10, nodes.merge.y - 10],
    width: NODE.width + 20,
    height: NODE.height + 20,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.orange,
    stroke_width: 5,
    opacity: blip(7.45, 0.6),
  });

  const frameRide = along(
    [outPort("merge"), ...wires.merge.slice(1), [inPort("output")[0] + 60, inPort("output")[1]]],
    7.8,
    8.8,
  );
  const riding: Pose = { x: sum(frameRide.x, -48), y: sum(frameRide.y, -27), scale: 0.1 };
  paper(draw, riding, gate(7.8, 8.8), false);
  words(draw, riding, { opacity: gate(7.8, 8.8) });
  square(draw, riding, { opacity: gate(7.8, 8.8) });

  for (const [index, name] of wireOrder.entries())
    for (let pulse = 0; pulse < 3; pulse++) {
      const start = 9.0 + pulse * 0.5 + index * 0.12;
      const ride = along(wires[name], start, start + 0.8, "linear");
      block(draw, ride.x, ride.y, 12, {
        angle: 45,
        opacity: gate(start, start + 0.8),
        color: palette.orange,
      });
    }

  const handoff = move(0, 1, times.compile + 0.1, 11.7);
  const sheet = blend(preview, iconPose(cardTrack("output")), handoff);
  const visible = gate(times.land, 11.7);
  paper(draw, sheet, visible);
  const printed = product(visible, appear(8.8, 9.0));
  words(draw, sheet, { opacity: printed, shift: move(-60, 0, 8.8, 9.3, "out_cubic") });
  square(draw, sheet, { opacity: printed, grow: move(0, 1, 8.8, 9.3, "out_back") });
  imprint(draw, sheet, { opacity: visible, reveal: 1 });
}
