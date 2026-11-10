import { palette } from "../../src/shared/design/palette.js";
import { appear, blip, gate, move, product, sum, vector } from "../clock.js";
import { polyline } from "../graph/drawing.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { resources } from "../components/resources.js";
import { passRow, ROW_PITCH } from "../layout.js";
import { times } from "../timeline.js";

const ROW = { width: 1100, height: 96 } as const;
const SLOT = 1300;

/** The plan runs three times, faster each time: a sense of a frame loop. */
const cycles = [
  { start: times.execute, step: 0.5 },
  { start: times.execute + 2.1, step: 0.34 },
  { start: times.execute + 3.6, step: 0.24 },
] as const;

export function executions(index: number): number[] {
  return cycles.map(({ start, step }) => start + index * step);
}

/** Each pass ejects the resource it writes; a bracket steps through the passes in order. */
export function plan(draw: Drawing): void {
  for (const [index, resource] of resources.entries()) {
    const [, rowY] = passRow(index);
    const centre = rowY + ROW.height / 2;
    const eject = times.extend + 0.7 + index * 0.22;
    const retract = times.submit + index * 0.06;
    const out = sum(
      move(0, 1, eject, eject + 0.6, "out_back"),
      move(0, -1, retract, retract + 0.45, "in_back"),
    );
    const visible = gate(eject, retract + 0.45);
    const end = 120 + ROW.width;
    draw.path({
      data: polyline([
        [end, centre],
        [SLOT, centre],
      ]),
      stroke_paint: palette.ink,
      stroke_width: 2,
      trim_end: appear(eject + 0.2, eject + 0.5),
      opacity: product(visible, out),
    });
    const pose: Pose = {
      x: sum(end, product(out, SLOT - end)),
      y: sum(centre, product(out, -resource.height / 2)),
      scale: sum(0.05, product(out, 0.95)),
    };
    resource.draw(draw, pose, visible);
    draw.shape({
      position: vector(sum(pose.x, -10), sum(pose.y, -10)),
      width: resource.width + 20,
      height: resource.height + 20,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: palette.orange,
      stroke_width: 4,
      opacity: product(visible, sum(...executions(index).map((at) => blip(at + 0.1, 0.4)))),
    });
  }

  const [, first] = passRow(0);
  const steps = cycles.flatMap(({ start, step }, cycle) => [
    ...(cycle ? [move(0, -3 * ROW_PITCH, start - 0.14, start)] : []),
    ...[1, 2, 3].map((index) =>
      move(0, ROW_PITCH, start + index * step - 0.14, start + index * step),
    ),
  ]);
  const last = cycles[cycles.length - 1]!;
  draw.shape({
    position: vector(108, sum(first - 12, ...steps)),
    width: ROW.width + 24,
    height: ROW.height + 24,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.orange,
    stroke_width: 5,
    opacity: product(
      gate(times.execute - 0.2, last.start + 3 * last.step + 0.5),
      appear(times.execute - 0.2, times.execute),
    ),
    motion_blur: 180,
  });
}
