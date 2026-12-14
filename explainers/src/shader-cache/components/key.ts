import { expressions as e } from "@lumiscia/lumen-shared";
import type { Expr } from "@lumiscia/lumen-shared";
import { eased } from "../../lib/clock.js";
import { rect, typeset, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import {
  dock,
  key,
  launched,
  plan,
  planGroup,
  programGroup,
  programs,
  slots,
} from "../lib/layout.js";
import type { ProgramId } from "../lib/layout.js";
import { grouped, visible } from "../lib/motion.js";
import type { Group } from "../lib/motion.js";
import { beats } from "../timing.js";

/** Notches encode the descriptor: identical across plans, different between S and T. */
const teeth = { S: [16, 30, 20], T: [28, 14, 24] } as const;

function keyShape(id: ProgramId, group: Group, opacity: Expr<number>): Drawing {
  const color = programs[id].color;
  return grouped(group, [
    ...teeth[id].map((length, tooth) =>
      rect(
        { position: [key.width - 2, 6 + tooth * 15], width: length, height: 10 },
        { fill: color, opacity },
      ),
    ),
    rect({ width: key.width, height: key.height, border_radius: 10 }, { fill: color, opacity }),
    typeset(
      {
        content: id,
        font_family: id === "S" ? fonts.serif : fonts.sans,
        font_size: 42,
        font_weight: id === "S" ? 400 : 600,
        position: [24, 2],
      },
      { fill: id === "S" ? palette.ink : palette.paper, opacity },
    ),
  ]);
}

/**
 * A key rides its plan, then is ejected along a straight tether into its program's keyhole.
 * The tether grows with the key and stays as a record of which plans share the program.
 */
export function keyFlight(index: number, id: ProgramId): { tether: Drawing; key: Drawing } {
  const card = planGroup(index);
  const target = programGroup(id);
  const slot = slots[id];
  const end = dock(index);
  const launch = launched(index, id);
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
  // The tether's ends hold still while it shows, so its angle and length are constants.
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
  const tether = rect(
    {
      position: [start.x, start.y - 1.5],
      anchor: [0, 1.5],
      width: Math.round(length),
      height: 3,
      rotation: angle,
      scale: e.vec2(flight.mul(eased("in_cubic", beats.fold - 0.15, 0.3).oneMinus()), 1),
    },
    { fill: programs[id].color, opacity: visible(launch, beats.fold + 0.15) },
  );
  return {
    tether,
    key: keyShape(id, group, visible(beats.plans[index]!, beats.fold + 0.35)),
  };
}
