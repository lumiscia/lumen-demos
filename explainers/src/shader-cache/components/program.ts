import { expressions as e } from "@lumiscia/lumen-shared";
import { eased, ramp } from "../../lib/clock.js";
import { ellipse, rect, typeset, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import {
  dock,
  docked,
  key,
  planIndices,
  program,
  programGroup,
  programs,
  stage,
} from "../lib/layout.js";
import type { ProgramId } from "../lib/layout.js";
import { grouped, visible } from "../lib/motion.js";
import { beats } from "../timing.js";

const cell = { width: program.width / program.columns, height: program.height / program.rows };
const gap = 8;
/** How far a peeled cell flies on screen, in the lifted program's local pixels. */
const peel = 1250 / stage.scale;
const tenths = (value: number) => Number(value.toFixed(1));

/**
 * Compiling is the expensive part: the first docked key releases every cell of the program,
 * which fly out of the keyhole and lock into place. Later keys only knock the finished program.
 * The S program later peels open to show its retained resources, then closes again.
 */
export function programBlock(id: ProgramId): Drawing {
  const keyhole = { x: dock(1).x + key.width, y: program.height / 2 };
  const compile = beats.compile + (id === "T" ? 0.1 : 0);
  const size = { width: cell.width - gap, height: cell.height - gap };
  const cells = Array.from({ length: program.columns * program.rows }, (_, index) => {
    const column = index % program.columns;
    const row = Math.floor(index / program.columns);
    const x = column * cell.width + gap / 2;
    const y = row * cell.height + gap / 2;
    const centre = { x: x + size.width / 2, y: y + size.height / 2 };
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
    const offset = (axis: "x" | "y") =>
      plus(
        lock.oneMinus().mul(keyhole[axis] - centre[axis]),
        times(tenths((away[axis] / distance) * peel), opened),
      );
    const scale = times(lock.mul(0.85).add(0.15), plus(1, times(opened, -0.4)));
    return rect(
      {
        ...size,
        border_radius: 8,
        anchor: [size.width / 2, size.height / 2],
        position: e.vec2(plus(x, offset("x")), plus(y, offset("y"))),
        scale: e.vec2(scale, scale),
        rotation: plus(
          lock.oneMinus().mul(row === 0 ? -90 : 90),
          times(column < 2 ? -70 : 70, opened),
        ),
      },
      { fill: programs[id].color, opacity: ramp(start, 0.06) },
    );
  });
  const ready = compile + 0.75;
  const shown =
    id === "S"
      ? visible(ready, beats.peel + 0.15).add(ramp(beats.close + 0.4, 0.2))
      : ramp(ready, 0.15);
  const mark = id === "S" ? palette.ink : palette.paper;
  return grouped(programGroup(id), [
    rect(
      { width: program.width, height: program.height, border_radius: 16 },
      { fill: palette.ink, opacity: ramp(compile + 0.3, 0.2) },
    ),
    ...cells,
    typeset(
      {
        content: id,
        font_family: id === "S" ? fonts.serif : fonts.sans,
        font_size: 150,
        font_weight: id === "S" ? 400 : 600,
        position: [36, 34],
      },
      { fill: mark, opacity: shown },
    ),
    // One dot per plan sharing this program, each appearing as its key docks.
    ...planIndices.map((index) => {
      const pop = eased("out_back", docked(index, id), 0.35);
      return ellipse(
        {
          position: [448 + index * 30, 24],
          width: 20,
          height: 20,
          anchor: [10, 10],
          scale: e.vec2(pop, pop),
        },
        { fill: mark, opacity: shown },
      );
    }),
  ]);
}
