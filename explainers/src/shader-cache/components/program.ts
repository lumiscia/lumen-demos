import { rect, text } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { dock, docked, key, program, programGroup, programs } from "../lib/layout.js";
import type { ProgramId } from "../lib/layout.js";
import { eased, pivot, place, visible } from "../lib/motion.js";
import { beats } from "../timing.js";

const cell = { width: program.width / program.columns, height: program.height / program.rows };
const gap = 8;
const tenths = (value: number) => Number(value.toFixed(1));

/**
 * Compiling is the expensive part: the first docked key releases every cell of the program,
 * which fly out of the keyhole and lock into place. Later keys only knock the finished program.
 * The S program later peels open to show its retained resources, then closes again.
 */
export function programBlock(id: ProgramId) {
  const group = programGroup(id);
  const keyhole = { x: dock(1).x + key.width, y: program.height / 2 };
  const compile = beats.compile + (id === "T" ? 0.1 : 0);
  const cells = Array.from({ length: program.columns * program.rows }, (_, index) => {
    const column = index % program.columns;
    const row = Math.floor(index / program.columns);
    const x = column * cell.width + gap / 2;
    const y = row * cell.height + gap / 2;
    const centre = { x: x + (cell.width - gap) / 2, y: y + (cell.height - gap) / 2 };
    const start = compile + (column + row * 0.5) * 0.07;
    const lock = eased("out_back", start, 0.45);
    const away = { x: centre.x - program.width / 2, y: centre.y - program.height / 2 };
    const distance = Math.hypot(away.x, away.y);
    const opened =
      id === "S"
        ? eased("in_back", beats.peel + index * 0.025, 0.4).sub(
            eased("out_back", beats.close + index * 0.035, 0.55),
          )
        : 0;
    const flyOut = (axis: "x" | "y") =>
      plus(
        lock.oneMinus().mul(keyhole[axis] - centre[axis]),
        times(tenths((away[axis] / distance) * 1250), opened),
      );
    return rect({
      ...pivot(group, x, y, cell.width - gap, cell.height - gap, {
        dx: flyOut("x"),
        dy: flyOut("y"),
        scale: times(lock.mul(0.85).add(0.15), plus(1, times(opened, -0.4))),
      }),
      width: cell.width - gap,
      height: cell.height - gap,
      border_radius: 8,
      rotation: plus(
        lock.oneMinus().mul(row === 0 ? -90 : 90),
        times(column < 2 ? -70 : 70, opened),
      ),
      fill_paint: programs[id].color,
      opacity: ramp(start, 0.06),
    });
  });
  const ready = compile + 0.75;
  const shown =
    id === "S"
      ? visible(ready, beats.peel + 0.15).add(ramp(beats.close + 0.4, 0.2))
      : ramp(ready, 0.15);
  return [
    rect({
      ...place(group, 0, 0),
      width: program.width,
      height: program.height,
      border_radius: 16,
      fill_paint: palette.ink,
      opacity: ramp(compile + 0.3, 0.2),
    }),
    ...cells,
    text({
      ...place(group, 36, 34),
      content: id,
      font_family: id === "S" ? fonts.serif : fonts.sans,
      font_size: 150,
      font_weight: id === "S" ? 400 : 600,
      color: id === "S" ? palette.ink : palette.paper,
      opacity: shown,
    }),
    // One dot per plan sharing this program, each appearing as its key docks.
    ...[0, 1, 2].map((index) =>
      rect({
        ...pivot(group, 448 + index * 30, 24, 20, 20, {
          scale: eased("out_back", docked(index, id), 0.35),
        }),
        geometry_kind: "ellipse",
        width: 20,
        height: 20,
        fill_paint: id === "S" ? palette.ink : palette.paper,
        opacity: shown,
      }),
    ),
  ];
}
