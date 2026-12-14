import { expressions as e, nodes as n, type TextSpan } from "@lumiscia/lumen-shared";

import { CLIMB, cells } from "../components/cells.js";
import { draw, filled, rect, stroked } from "../components/draw.js";
import { PX, PY } from "../components/finished.js";
import { graph } from "../components/graph.js";
import { headline } from "../components/headline.js";
import { black, masked, pick, stack, type Layer, type Raster } from "../components/layers.js";
import { arrive, move } from "../components/motion.js";
import { stages } from "../components/picture.js";
import { breakup, screen } from "../components/screen.js";
import { morph } from "../lib/forms.js";
import { between, count, flag, pulse, stepped } from "../lib/signals.js";
import { offsetAt } from "../lib/source.js";
import { DIM, MARGIN, MONO, SMALL, WHITE } from "../theme.js";
import { beat } from "../track.js";
import type { Shot } from "./shot.js";

const NODES = [
  "fractal_noise",
  "levels",
  "color_grade",
  "path_2d",
  "merge",
  "glow",
  "media_output",
] as const;

const VIEW = { x: 1500, y: 490, side: 700 } as const;

/** Line `i` of the file, typed from frame `start`. */
function fileLine(type: string, i: number, start: number): Layer {
  const spans: TextSpan[] = [
    { text: '{ "type": ', color: DIM },
    { text: `"${type}"`, color: WHITE },
    { text: i === NODES.length - 1 ? " }" : " },", color: DIM },
  ];
  return n.text({
    content: spans,
    font_family: MONO,
    font_weight: 500,
    font_size: 46,
    position: [MARGIN, 410 + i * 64],
    alignment_vertical: "baseline",
    glyph_opacity: flag(e.glyph.lt(e.frame.sub(start).mul(6))),
    opacity: flag(e.frame.gte(start)),
    font_features: { liga: 0, calt: 0 },
  });
}

/** Each line of the file is a node: as it is typed the node joins the graph and the picture gains a step. */
export const write: Shot = {
  name: "write",
  sixteenths: 16,
  enter: 8,
  build(t, source) {
    const land = [2, beat(t, 1), beat(t, 2), beat(t, 3), beat(t, 7), beat(t, 9), beat(t, 12)];
    const built = stages({
      cx: PX,
      cy: PY,
      form: morph([1, 0], 50, 30),
      scale: 0.9,
      rotation: e.frame.mul(0.3),
    });
    // Before the form cuts it, a node's output fills the frame; it is shown through a square.
    const viewport = draw(
      filled(rect({ x: PX - 450, y: PY - 450, width: 900, height: 900 }), WHITE),
    );
    const square = (raster: Raster) => masked(raster, viewport);
    const sofar = pick(
      count([land[1] ?? 0, land[2] ?? 0, land[4] ?? 0, land[5] ?? 0]),
      square(built.noise),
      square(built.levels),
      square(built.light),
      built.cut,
      built.full,
    );
    const placed = move(sofar, {
      pivot: [PX, PY],
      scale: pulse(land, 6, 0.07).add(VIEW.side / 900),
      x: VIEW.x - PX,
      y: VIEW.y - PY,
    });
    const corner = [VIEW.x - VIEW.side / 2, VIEW.y - VIEW.side / 2] as const;
    const printed = cells(placed, {
      source,
      size: SMALL,
      offset: offsetAt(source, '"type":"fractal_noise"', corner[0], corner[1], SMALL),
      scroll: CLIMB,
      gain: 1.5,
    });

    const nodes = graph({
      land,
      lit: (node) => between(land[node] ?? 0, (land[node] ?? 0) + 5),
      feed: [VIEW.x, VIEW.y + VIEW.side / 2],
    });
    const frameBox = draw(
      stroked(rect({ x: corner[0], y: corner[1], width: VIEW.side, height: VIEW.side }), "#5a5a5a"),
    );
    const back = screen(stack(black(), printed), {
      split: pulse(land, 3, 8),
      scan: 0.1,
      seed: stepped(2),
    });
    const lines = NODES.map((type, i) => fileLine(type, i, land[i] ?? 0));
    const whole = screen(
      stack(back, frameBox, headline("Write"), ...lines, nodes),
      breakup(t.frames, 4),
    );
    return arrive(whole, [1, 0], 8);
  },
};
