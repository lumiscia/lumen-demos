import { ease, sec, tween } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { path, shape } from "../components/ink.js";
import { resources } from "../components/resources.js";
import { passRow, polyline, ROW_PITCH } from "../lib/layout.js";
import { blip } from "../lib/motion.js";
import type { Pose } from "../lib/pose.js";
import { cycles, executions } from "../lib/schedule.js";
import { beats } from "../timing.js";

const ROW = { width: 1100, height: 96 } as const;
const SLOT = 1300;

/** Each pass ejects the resource it writes. */
function ejected(index: number) {
  const resource = resources[index]!;
  const [, rowY] = passRow(index);
  const centre = rowY + ROW.height / 2;
  const eject = beats.extend + 0.7 + index * 0.22;
  const retract = beats.submit + index * 0.06;
  const out = tween(0, 1, sec(eject), sec(0.6), ease.outBack).add(
    tween(0, -1, sec(retract), sec(0.45), ease.inBack),
  );
  const visible = between(sec(eject), sec(retract + 0.45));
  const end = 120 + ROW.width;
  const pose: Pose = {
    x: out.mul(SLOT - end).add(end),
    y: out.mul(-resource.height / 2).add(centre),
    scale: out.mul(0.95).add(0.05),
  };
  return [
    path({
      data: polyline([
        [end, centre],
        [SLOT, centre],
      ]),
      stroke_paint: palette.ink,
      stroke_width: 2,
      trim_end: tween(0, 1, sec(eject + 0.2), sec(0.3), ease.outCubic),
      opacity: visible.mul(out),
    }),
    ...resource.draw(pose, visible),
    shape({
      position: point(plus(pose.x, -10), plus(pose.y, -10)),
      width: resource.width + 20,
      height: resource.height + 20,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: palette.orange,
      stroke_width: 4,
      opacity: times(visible, plus(...executions(index).map((at) => blip(at + 0.1, 0.4)))),
    }),
  ];
}

/** A bracket steps through the passes in order, once per cycle. */
function bracket() {
  const [, first] = passRow(0);
  const steps = cycles.flatMap(({ start, step }, cycle) => [
    ...(cycle ? [tween(0, -3 * ROW_PITCH, sec(start - 0.14), sec(0.14), ease.inOutCubic)] : []),
    ...[1, 2, 3].map((index) =>
      tween(0, ROW_PITCH, sec(start + index * step - 0.14), sec(0.14), ease.inOutCubic),
    ),
  ]);
  const last = cycles[cycles.length - 1]!;
  return shape({
    position: point(108, plus(first - 12, ...steps)),
    width: ROW.width + 24,
    height: ROW.height + 24,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.orange,
    stroke_width: 5,
    opacity: between(sec(beats.execute - 0.2), sec(last.start + 3 * last.step + 0.5)).mul(
      tween(0, 1, sec(beats.execute - 0.2), sec(0.2), ease.outCubic),
    ),
    motion_blur: 180,
  });
}

export function plan() {
  return [...resources.flatMap((_, index) => ejected(index)), bracket()];
}
