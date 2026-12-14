import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { path, rect, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { resources } from "../components/resources.js";
import { passRow, polyline, rowPitch } from "../lib/layout.js";
import { blip } from "../lib/motion.js";
import type { Pose } from "../lib/pose.js";
import { cycles, executions } from "../lib/schedule.js";
import { beats } from "../timing.js";

const row = { width: 1100, height: 96 } as const;
/** Where an ejected resource docks, right of its pass. */
const dockX = 1300;

/** Each pass ejects the resource it writes, and flashes it each time the pass executes. */
function ejected(index: number): Drawing[] {
  const resource = resources[index]!;
  const [left, top] = passRow(index);
  const centre = top + row.height / 2;
  const eject = beats.extend + 0.7 + index * 0.22;
  const retract = beats.submit + index * 0.06;
  const out = e
    .tween(0, 1, e.sec(eject), e.sec(0.6), "out_back")
    .add(e.tween(0, -1, e.sec(retract), e.sec(0.45), "in_back"));
  const visible = between(e.sec(eject), e.sec(retract + 0.45));
  const end = left + row.width;
  const pose: Pose = {
    x: out.mul(dockX - end).add(end),
    y: out.mul(-resource.height / 2).add(centre),
    scale: out.mul(0.95).add(0.05),
  };
  return [
    path(
      {
        data: polyline([
          [end, centre],
          [dockX, centre],
        ]),
      },
      {
        stroke: palette.ink,
        width: 2,
        trim: { end: e.tween(0, 1, e.sec(eject + 0.2), e.sec(0.3), "out_cubic") },
        opacity: visible.mul(out),
      },
    ),
    ...resource.draw(pose, visible),
    rect(
      {
        position: e.vec2(plus(pose.x, -10), plus(pose.y, -10)),
        width: resource.width + 20,
        height: resource.height + 20,
      },
      {
        stroke: palette.orange,
        width: 4,
        opacity: times(visible, plus(...executions(index).map((at) => blip(at + 0.1, 0.4)))),
      },
    ),
  ];
}

/** A bracket steps through the passes in order, once per cycle. */
function bracket(): Drawing {
  const [, first] = passRow(0);
  const steps = cycles.flatMap(({ start, step }, cycle) => [
    ...(cycle ? [e.tween(0, -3 * rowPitch, e.sec(start - 0.14), e.sec(0.14), "in_out_cubic")] : []),
    ...[1, 2, 3].map((index) =>
      e.tween(0, rowPitch, e.sec(start + index * step - 0.14), e.sec(0.14), "in_out_cubic"),
    ),
  ]);
  const last = cycles[cycles.length - 1]!;
  return rect(
    {
      position: e.vec2(108, plus(first - 12, ...steps)),
      width: row.width + 24,
      height: row.height + 24,
    },
    {
      stroke: palette.orange,
      width: 5,
      opacity: between(e.sec(beats.execute - 0.2), e.sec(last.start + 3 * last.step + 0.5)).mul(
        e.tween(0, 1, e.sec(beats.execute - 0.2), e.sec(0.2), "out_cubic"),
      ),
    },
  );
}

export function plan(): Drawing[] {
  return [...resources.flatMap((_, index) => ejected(index)), bracket()];
}
