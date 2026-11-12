import { vec2 } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";
import { rect, text } from "../../components/primitives.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { dock, key, plan, planGroup, programGroup, programs, slots } from "../lib/layout.js";
import type { ProgramId } from "../lib/layout.js";
import { eased, place, visible } from "../lib/motion.js";
import type { Group } from "../lib/motion.js";
import { beats } from "../timing.js";

/** Notches encode the descriptor: identical across plans, different between S and T. */
const teeth = { S: [16, 30, 20], T: [28, 14, 24] } as const;

function keyParts(id: ProgramId, group: Group, opacity: Expr<number>) {
  const color = programs[id].color;
  return [
    ...teeth[id].map((height, tooth) =>
      rect({
        ...place(group, key.width - 2, 6 + tooth * 15),
        width: height,
        height: 10,
        fill_paint: color,
        opacity,
      }),
    ),
    rect({
      ...place(group, 0, 0),
      width: key.width,
      height: key.height,
      border_radius: 10,
      fill_paint: color,
      opacity,
    }),
    text({
      ...place(group, 24, 2),
      content: id,
      font_family: id === "S" ? fonts.serif : fonts.sans,
      font_size: 42,
      font_weight: id === "S" ? 400 : 600,
      color: id === "S" ? palette.ink : palette.paper,
      opacity,
    }),
  ];
}

/**
 * A key rides its plan, then is ejected along a straight tether into its program's keyhole.
 * The tether grows with the key and stays as a record of which plans share the program.
 */
export function keyFlight(index: number, id: ProgramId) {
  const card = planGroup(index);
  const target = programGroup(id);
  const slot = slots[id];
  const end = dock(index);
  const launch = beats.plans[index]! + beats.launch + (id === "T" ? 0.1 : 0);
  const flight = eased("out_cubic", launch, beats.flight);
  const from = { x: plus(card.x, slot.x), y: plus(card.y, slot.y) };
  const to = {
    x: plus(target.x, times(target.scale, end.x)),
    y: plus(target.y, times(target.scale, end.y)),
  };
  const toward = (axis: "x" | "y") =>
    plus(from[axis], times(plus(to[axis], times(from[axis], -1)), flight));
  const group: Group = {
    x: toward("x"),
    y: toward("y"),
    scale: eased("in_back", beats.fold, 0.35).oneMinus(),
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
  const tether = rect({
    position: [start.x, start.y - 1.5],
    anchor: [0, 1.5],
    width: Math.round(length),
    height: 3,
    rotation: angle,
    fill_paint: programs[id].color,
    scale: vec2(flight.mul(eased("in_cubic", beats.fold - 0.15, 0.3).oneMinus()), 1),
    opacity: visible(launch, beats.fold + 0.15),
  });
  return {
    tether,
    key: keyParts(id, group, visible(beats.plans[index]!, beats.fold + 0.35)),
  };
}
