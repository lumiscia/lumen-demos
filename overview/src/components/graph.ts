import {
  ease,
  frame,
  hex,
  mod,
  nodes as n,
  tween,
  vec2,
  when,
  type Condition,
} from "@lumiscia/lumen-sdk";

import { flag } from "../lib/signals.js";
import { BLACK, DIM, MARGIN, MONO, MONO_ADVANCE, WHITE } from "../theme.js";
import { circle, draw, filled, path, stroked } from "./draw.js";
import { show, stack, type Layer } from "./layers.js";
import { arrow } from "./marks.js";

// The picture's own graph, as the composition wires it, in a row along the foot of the frame.
const LABEL = 30;
const BOX_H = 66;
const PAD = 20;
const GAP = 44;
const CHAIN = 946;

interface Box {
  readonly type: string;
  readonly x: number;
  readonly y: number;
}

function boxWidth(type: string): number {
  return type.length * LABEL * MONO_ADVANCE + 2 * PAD;
}

const BOXES: readonly Box[] = (() => {
  let x = MARGIN;
  const row = ["fractal_noise", "levels", "color_grade", "merge", "glow", "media_output"].map(
    (type) => {
      const box = { type, x, y: CHAIN };
      x += boxWidth(type) + GAP;
      return box;
    },
  );
  const [noise, levels, grade, merge, glow, output] = row as [Box, Box, Box, Box, Box, Box];
  const mask = {
    type: "path_2d",
    x: merge.x + (boxWidth("merge") - boxWidth("path_2d")) / 2,
    y: CHAIN - 100,
  };
  return [noise, levels, grade, mask, merge, glow, output];
})();
const OUTPUT = 6;
const WIRES = [
  [0, 1],
  [1, 2],
  [2, 4],
  [3, 4],
  [4, 5],
  [5, 6],
] as const;
/** Frames a signal takes to cross a wire. */
const FLOW = 14;

export interface GraphOptions {
  /** Per node, when it is highlighted. */
  readonly lit: (node: number) => Condition;
  /** The frame each node lands on; without it the whole graph is there from the first frame. */
  readonly land?: readonly number[];
  /** Where the output's dashed line leads. */
  readonly feed?: readonly [number, number];
}

/** The node graph: nodes drop into place, wires draw themselves, and a signal runs along each. */
export function graph({ lit, land, feed }: GraphOptions): Layer {
  const at = (node: number): number => land?.[node] ?? -100;
  const inset = (BOX_H - LABEL * 1.2) / 2;
  const boxes = BOXES.map(({ type, x, y }, i) =>
    n.text({
      content: type,
      font_family: MONO,
      font_weight: 500,
      font_size: LABEL,
      color: when(lit(i), hex(BLACK), hex(WHITE)),
      position: vec2(x + PAD, tween(y + inset + 26, y + inset, at(i), 8, ease.outBack)),
      highlight: {
        paint: when(lit(i), hex(WHITE), hex("#242424")),
        padding: [PAD, inset],
        radius: 12,
      },
      opacity: flag(frame.gte(at(i))),
      font_features: { liga: 0, calt: 0 },
    }),
  );
  const wires = WIRES.flatMap(([from, to], i) => {
    const a = BOXES[from] as Box;
    const b = BOXES[to] as Box;
    const down = a.x + boxWidth(a.type) / 2;
    const [x1, y1, x2, y2] =
      a.y === b.y
        ? [a.x + boxWidth(a.type), a.y + BOX_H / 2, b.x, b.y + BOX_H / 2]
        : [down, a.y + BOX_H, down, b.y];
    const drawn = Math.max(at(from), at(to)) + 6;
    const along = mod(frame.add(FLOW - i * 3), FLOW).div(FLOW);
    return [
      stroked(path(`M ${x1} ${y1} L ${x2} ${y2}`), DIM, 3, {
        opacity: flag(frame.gte(drawn - 6)),
        trim_end: tween(0, 1, drawn - 6, 6, ease.outCubic),
      }),
      filled(circle(along.mul(x2 - x1).add(x1), along.mul(y2 - y1).add(y1), 10), WHITE, {
        opacity: flag(frame.gte(drawn)),
      }),
    ];
  });
  const out = BOXES[OUTPUT] as Box;
  const right = out.x + boxWidth(out.type);
  const lead =
    feed === undefined
      ? []
      : [
          show(
            arrow({
              points: [
                [right + 12, out.y + BOX_H / 2],
                [right + 200, out.y + BOX_H / 2],
                [feed[0], feed[1] + 220],
                [feed[0], feed[1] + 20],
              ],
              color: DIM,
              trim: tween(0, 1, at(OUTPUT) + 2, 10, ease.outCubic),
              march: frame.mul(1.5),
            }),
            flag(frame.gte(at(OUTPUT))),
          ),
        ];
  return stack(draw(...wires), ...boxes, ...lead);
}
