import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { rectangle, text } from "../../src/shared/graph/scene.js";
import { beats, ease, place, visible } from "../motion.js";
import type { Group } from "../motion.js";
import { dock, key, plan, planGroup, programGroup, programs, slots } from "./layout.js";
import type { ProgramId } from "./layout.js";

/** Each plan draws different content, but asks for the same two programs. */
const contents: readonly (readonly [
  number,
  number,
  number,
  number,
  "rectangle" | "ellipse",
  string,
])[][] = [
  [
    [26, 72, 96, 96, "ellipse", palette.orange],
    [140, 84, 200, 22, "rectangle", palette.ink],
    [140, 128, 140, 22, "rectangle", palette.ink],
  ],
  [
    [26, 72, 150, 96, "rectangle", palette.blue],
    [196, 80, 80, 80, "ellipse", palette.ink],
    [296, 110, 60, 50, "rectangle", palette.orange],
  ],
  [
    [26, 92, 64, 64, "rectangle", palette.ink],
    [108, 72, 64, 64, "rectangle", palette.orange],
    [190, 104, 64, 64, "rectangle", palette.blue],
    [272, 84, 72, 72, "ellipse", palette.ink],
  ],
];

export function planCard(composition: Composition, index: number): CompositionNode[] {
  const group = planGroup(index);
  return [
    rectangle(composition, {
      ...place(group, 10, 10),
      width: plan.width,
      height: plan.height,
      border_radius: 14,
      fill_paint: palette.ink,
    }),
    rectangle(composition, {
      ...place(group, 0, 0),
      width: plan.width,
      height: plan.height,
      border_radius: 14,
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 3,
    }),
    text(composition, {
      ...place(group, 26, 22),
      content: `PLAN ${"ABC"[index]}`,
      font_family: fonts.mono,
      font_size: 24,
      color: palette.ink,
    }),
    ...contents[index]!.map(([x, y, width, height, geometry_kind, color]) =>
      rectangle(composition, {
        ...place(group, x, y),
        geometry_kind,
        width,
        height,
        border_radius: geometry_kind === "rectangle" ? 6 : 0,
        fill_paint: color as `#${string}`,
      }),
    ),
  ];
}

/** Notches encode the descriptor: identical across plans, different between S and T. */
const teeth = { S: [16, 30, 20], T: [28, 14, 24] } as const;

function keyParts(composition: Composition, id: ProgramId, group: Group, opacity: string) {
  const color = programs[id].color;
  return [
    ...teeth[id].map((height, tooth) =>
      rectangle(composition, {
        ...place(group, key.width - 2, 6 + tooth * 15),
        width: height,
        height: 10,
        fill_paint: color,
        opacity: `=${opacity}` as const,
      }),
    ),
    rectangle(composition, {
      ...place(group, 0, 0),
      width: key.width,
      height: key.height,
      border_radius: 10,
      fill_paint: color,
      opacity: `=${opacity}` as const,
    }),
    text(composition, {
      ...place(group, 24, 2),
      content: id,
      font_family: id === "S" ? fonts.serif : fonts.sans,
      font_size: 42,
      font_weight: id === "S" ? 400 : 600,
      color: id === "S" ? palette.ink : palette.paper,
      opacity: `=${opacity}` as const,
    }),
  ];
}

/**
 * A key rides its plan, then is ejected along a straight tether into its program's keyhole.
 * The tether grows with the key and stays as a record of which plans share the program.
 */
export function keyFlight(composition: Composition, index: number, id: ProgramId) {
  const card = planGroup(index);
  const target = programGroup(id);
  const slot = slots[id];
  const end = dock(index);
  const launch = beats.plans[index]! + beats.launch + (id === "T" ? 0.1 : 0);
  const flight = ease("out_cubic", launch, beats.flight);
  const from = { x: `(${card.x} + ${slot.x})`, y: `(${card.y} + ${slot.y})` };
  const to = {
    x: `(${target.x} + (${target.scale}) * ${end.x})`,
    y: `(${target.y} + (${target.scale}) * ${end.y})`,
  };
  const shrink = `(1 - ${ease("in_back", beats.fold, 0.35)})`;
  const group: Group = {
    x: `${from.x} + (${to.x} - ${from.x}) * ${flight}`,
    y: `${from.y} + (${to.y} - ${from.y}) * ${flight}`,
    scale: shrink,
  };
  // Fixed endpoints while the tether is visible, so its angle and length are constants.
  const start = {
    x: plan.x + slot.x + key.width / 2,
    y: plan.rows[index]! + slot.y + key.height / 2,
  };
  const finish = {
    x: programs[id].x + end.x + key.width / 2,
    y: programs[id].y + end.y + key.height / 2,
  };
  const length = Math.hypot(finish.x - start.x, finish.y - start.y);
  const angle = (Math.atan2(finish.y - start.y, finish.x - start.x) * 180) / Math.PI;
  const tether = rectangle(composition, {
    position: [start.x, start.y - 1.5],
    anchor: [0, 1.5],
    width: Math.round(length),
    height: 3,
    rotation: angle,
    fill_paint: programs[id].color,
    scale: `=vec2(${flight} * (1 - ${ease("in_cubic", beats.fold - 0.15, 0.3)}), 1)` as const,
    opacity: `=${visible(launch, beats.fold + 0.15)}` as const,
  });
  return {
    tether,
    key: keyParts(composition, id, group, visible(beats.plans[index]!, beats.fold + 0.35)),
  };
}
