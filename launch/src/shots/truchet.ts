import { defineComposition, expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";
import { fill, LOW, outline, render, shadowed, type Raster } from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
import { pickColor } from "../lib/pick.js";
import { GREEN, INK, ORANGE, PAPER, PINK, RED, WHITE, YELLOW } from "../theme.js";

const CELL = 120;
const [COLS, ROWS] = [16, 9];
const TILES = COLS * ROWS;
const QUARTER = `M 0 0 L ${CELL} 0 A ${CELL} ${CELL} 0 0 1 0 ${CELL} Z`;
const PALETTE = [
  [INK, 10],
  [GREEN, 3],
  [PINK, 3],
  [YELLOW, 2],
  [ORANGE, 2],
  [RED, 2],
] as const;
/** Frames between swings. */
const SWING = 14;

/** The quarter turn a tile rests at after swing `swing`, different for every tile and swing. */
const rest = (swing: Expr<number>) =>
  e.floor(e.random(7, swing.mul(TILES).add(e.instance)).mul(4)).mul(90);

function scene(): Raster {
  const [col, row] = [e.mod(e.instance, COLS), e.floor(e.instance.div(COLS))];
  const clock = e.frame.add(70).sub(col.add(row).mul(1.9)).div(SWING);
  const [from, to] = [rest(e.floor(clock)), rest(e.floor(clock).add(1))];
  const swing = e.out_back(e.fract(clock).mul(2.6).clamp(0, 1));
  const tiles = n.instance_2d({
    drawing: fill(outline(QUARTER), WHITE),
    count: TILES,
    position: e.vec2(col, row).mul(CELL),
    anchor: [CELL / 2, CELL / 2],
    rotation: to.sub(from).mul(swing).add(from),
    tint: pickColor(e.random(5, e.instance), PALETTE),
  });
  return stack(bg(PAPER), render(shadowed(tiles, LOW)));
}

/** Quarter-circle tiles swung round by a diagonal wave. */
export const truchet = defineComposition({ name: "truchet", root: scene() });
