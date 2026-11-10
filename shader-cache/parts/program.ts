import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { rectangle, text } from "../../src/shared/graph/scene.js";
import { beats, ease, pivot, place, ramp, visible } from "../motion.js";
import { dock, docked, key, program, programGroup, programs } from "./layout.js";
import type { ProgramId } from "./layout.js";

const cell = { width: program.width / program.columns, height: program.height / program.rows };
const gap = 8;

/**
 * Compiling is the expensive part: the first docked key releases every cell of the program,
 * which fly out of the keyhole and lock into place. Later keys only knock the finished program.
 * The S program later peels open to show its retained resources, then closes again.
 */
export function programBlock(composition: Composition, id: ProgramId): CompositionNode[] {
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
    const lock = ease("out_back", start, 0.45);
    const away = { x: centre.x - program.width / 2, y: centre.y - program.height / 2 };
    const distance = Math.hypot(away.x, away.y);
    const opened =
      id === "S"
        ? `(${ease("in_back", beats.peel + index * 0.025, 0.4)} - ${ease("out_back", beats.close + index * 0.035, 0.55)})`
        : "0";
    return rectangle(composition, {
      ...pivot(group, x, y, cell.width - gap, cell.height - gap, {
        dx: `${keyhole.x - centre.x} * (1 - ${lock}) + ${((away.x / distance) * 1250).toFixed(1)} * ${opened}`,
        dy: `${keyhole.y - centre.y} * (1 - ${lock}) + ${((away.y / distance) * 1250).toFixed(1)} * ${opened}`,
        scale: `(0.15 + 0.85 * ${lock}) * (1 - 0.4 * ${opened})`,
      }),
      width: cell.width - gap,
      height: cell.height - gap,
      border_radius: 8,
      rotation:
        `=${row === 0 ? -90 : 90} * (1 - ${lock}) + ${column < 2 ? -70 : 70} * ${opened}` as const,
      fill_paint: programs[id].color,
      opacity: `=${ramp(start, 0.06)}` as const,
    });
  });
  const ready = compile + 0.75;
  const shown =
    id === "S"
      ? visible(ready, beats.peel + 0.15) + ` + ${ramp(beats.close + 0.4, 0.2)}`
      : ramp(ready, 0.15);
  return [
    rectangle(composition, {
      ...place(group, 0, 0),
      width: program.width,
      height: program.height,
      border_radius: 16,
      fill_paint: palette.ink,
      opacity: `=${ramp(compile + 0.3, 0.2)}` as const,
    }),
    ...cells,
    text(composition, {
      ...place(group, 36, 34),
      content: id,
      font_family: id === "S" ? fonts.serif : fonts.sans,
      font_size: 150,
      font_weight: id === "S" ? 400 : 600,
      color: id === "S" ? palette.ink : palette.paper,
      opacity: `=${shown}` as const,
    }),
    // One dot per plan sharing this program, each appearing as its key docks.
    ...[0, 1, 2].map((index) =>
      rectangle(composition, {
        ...pivot(group, 448 + index * 30, 24, 20, 20, {
          scale: ease("out_back", docked(index, id), 0.35),
        }),
        geometry_kind: "ellipse",
        width: 20,
        height: 20,
        fill_paint: id === "S" ? palette.ink : palette.paper,
        opacity: `=${shown}` as const,
      }),
    ),
  ];
}
