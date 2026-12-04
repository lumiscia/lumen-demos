import {
  ceil,
  ease,
  frame,
  hex,
  instance,
  key,
  keyframes,
  lerp,
  nodes as n,
  sin,
  tween,
  vec3,
  type Expr,
} from "@lumiscia/lumen-sdk";

import { ball, during, group, matt, pulse, unshaded, type Scene } from "../lib/nodes.js";
import { ground, type Point } from "../layout.js";
import { BIGGEST, SQUARES, type Square } from "../puzzle.js";
import { CABLE, GOLD, RED, WHITE } from "../theme.js";
import { FRAMES, SAMPLE, counted, runFrames, runs, shines } from "../timing.js";

/** How far inside its trees a small square's string runs, and outside them the biggest one's. */
const INSET = 0.17;
const OUTSET = 0.2;
const HEIGHT = 0.11;

type Corner = readonly [number, number];

/** The corners the string of square `k` turns at, from the top left. */
function loop(square: Square, k: number): readonly [Corner, Corner, Corner, Corner] {
  const pad = k === BIGGEST ? -OUTSET : INSET;
  const [x, z] = ground(square);
  const [left, top] = [x + pad, z + pad];
  const [right, bottom] = [x + square.side - pad, z + square.side - pad];
  return [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ];
}

const sides = (points: ReturnType<typeof loop>) =>
  points.map((from, i) => ({ from, to: points[(i + 1) % 4] ?? points[0] }));

/** Points evenly spaced round a loop. */
function round(points: ReturnType<typeof loop>, perSide: number): Point[] {
  return sides(points).flatMap(({ from, to }) =>
    Array.from({ length: perSide }, (_, i): Point => {
      const u = i / perSide;
      return [from[0] + (to[0] - from[0]) * u, HEIGHT, from[1] + (to[1] - from[1]) * u];
    }),
  );
}

/** Each instance's place, in order. */
const placed = ([first, ...rest]: readonly Point[]) =>
  keyframes(
    instance,
    "hold",
    key(0, vec3(...(first ?? [0, 0, 0]))),
    ...rest.map((point, i) => key(i + 1, vec3(...point))),
  );

/** How far round its square the string has run. */
const run = (k: number): Expr<number> => tween(0, 1, runs(k), runFrames(k), ease.inOutSine);

const shining = (k: number): Expr<number> => pulse(shines(k), 8, 36);

/** The cable, one straight run a side. */
function cable(k: number, points: ReturnType<typeof loop>): Scene[] {
  return sides(points).map(({ from, to }, i) => {
    const u = run(k).mul(4).sub(i).clamp(0, 1);
    const along = [to[0] - from[0], to[1] - from[1]] as const;
    const [w, d] = [Math.abs(along[0]), Math.abs(along[1])];
    return n.shape_3d({
      size: [1, 0.035, 1],
      position: vec3(u.mul(along[0] / 2).add(from[0]), 0.06, u.mul(along[1] / 2).add(from[1])),
      scale: vec3(
        w > 0 ? u.mul(w).add(0.045) : 0.045,
        u.mul(50).clamp(0, 1),
        d > 0 ? u.mul(d).add(0.045) : 0.045,
      ),
      material: matt(CABLE, 0.2),
    });
  });
}

/** The bulbs in red and gold by turns, which twinkle against each other and swell as it shines. */
function bulbs(k: number, points: ReturnType<typeof loop>): Scene[] {
  const big = k === BIGGEST;
  const spots = round(points, big ? 14 : 7);
  const size = big ? 0.17 : 0.135;
  return ([RED, GOLD] as const).map((color, c) => {
    const own = spots.filter((_, i) => (i + k) % 2 === c);
    const beat = sin(frame.mul(0.11).add(c * Math.PI + k))
      .mul(0.5)
      .add(0.5);
    const swell = shining(k).mul(0.45).add(beat.mul(0.16)).add(0.94).mul(size);
    return n.instance_3d({
      position: placed(own),
      count: ceil(run(k).mul(own.length)),
      scale: vec3(swell, swell, swell),
      scene: ball(unshaded(lerp(hex(color), hex(WHITE), shining(k).mul(0.3).add(beat.mul(0.1))))),
    });
  });
}

/** The warm light a lit small square throws on its snow, and the square's own patch of colour. */
function warmth(square: Square, k: number): Scene[] {
  const [x, z] = ground(square);
  const half = square.side / 2;
  const on = tween(0, 1, counted(k) - 4, 10, ease.outQuad);
  const flash = pulse(counted(k), 6, 34);
  const color = k % 3 === 0 ? RED : GOLD;
  const centre = [x + half, z + half] as const;
  const span = square.side - INSET * 2;
  return [
    n.shape_3d({
      shape: "plane",
      size: [span, 1, span],
      position: [centre[0], 0.03, centre[1]],
      material: unshaded(color, on.mul(flash.add(shining(k)).mul(0.06).add(0.94).clamp(0, 1))),
    }),
    n.light_3d({
      light: "point",
      position: [centre[0], 0.9, centre[1]],
      range: 2.2,
      color,
      intensity: on.mul(flash.add(shining(k)).mul(2.2).add(0.8)),
    }),
  ];
}

/** The biggest square's band of light outside the small ones, drawn under its string. */
function band(k: number, points: ReturnType<typeof loop>): Scene[] {
  const on = tween(0, 1, counted(k) - 6, 12, ease.outQuad);
  const bright = pulse(counted(k), 6, 40).add(shining(k));
  return sides(points).map(({ from, to }) => {
    const [w, d] = [Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])];
    const thick = 0.34;
    return n.shape_3d({
      shape: "plane",
      size: [w > 0 ? w + thick : thick, 1, d > 0 ? d - thick : thick],
      position: [(from[0] + to[0]) / 2, 0.028, (from[1] + to[1]) / 2],
      material: unshaded(GOLD, on.mul(bright.mul(0.06).add(0.94).clamp(0, 1))),
    });
  });
}

/** Dashes that trace the first square as the question is asked, and give way to its lights. */
function sample(): Scene {
  const square = SQUARES[0];
  if (!square) return group();
  const dashes = sides(loop(square, 0)).flatMap(({ from, to }) =>
    Array.from({ length: 6 }, (_, i) => ({ from, to, u: (i + 0.5) / 6 })),
  );
  const { at, frames } = SAMPLE;
  return during(
    at,
    runs(0) + runFrames(0),
    ...dashes.map(({ from, to, u }, i) => {
      const grown = tween(0, 1, at + (i * frames) / dashes.length, 10, ease.outBack).mul(
        tween(1, 0, runs(0) + (i * runFrames(0)) / dashes.length, 6),
      );
      const flat = from[1] === to[1];
      return n.shape_3d({
        size: flat ? [0.17, 0.05, 0.075] : [0.075, 0.05, 0.17],
        position: [from[0] + (to[0] - from[0]) * u, 0.06, from[1] + (to[1] - from[1]) * u],
        scale: vec3(grown, grown, grown),
        material: unshaded(RED),
      });
    }),
  );
}

export const lights = (): Scene =>
  group(
    sample(),
    ...SQUARES.map((square, k) => {
      const points = loop(square, k);
      return during(
        runs(k),
        FRAMES,
        ...(k === BIGGEST ? band(k, points) : warmth(square, k)),
        ...cable(k, points),
        ...bulbs(k, points),
      );
    }),
  );
