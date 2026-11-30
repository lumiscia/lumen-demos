import type { Point } from "./motion.js";
import type { Pose } from "./pose.js";

/** The artwork at its native size, centred. */
export const hero = { x: 480, y: 270, scale: 1 } as const satisfies Pose;

export const nodeSize = { width: 380, height: 96 } as const;
/** Left edge of the icon inside a card. */
export const iconX = 266;

/** Graph cards, laid out left to right in data-flow order. */
export const nodes = {
  shape: { x: 110, y: 230, title: "shape" },
  text: { x: 110, y: 730, title: "text" },
  merge: { x: 700, y: 480, title: "raster_multimerge" },
  output: { x: 1290, y: 480, title: "media_output" },
} as const;

export type NodeName = keyof typeof nodes;

export function inPort(name: NodeName): Point {
  const node = nodes[name];
  return [node.x, node.y + nodeSize.height / 2];
}

export function outPort(name: NodeName): Point {
  const node = nodes[name];
  return [node.x + nodeSize.width, node.y + nodeSize.height / 2];
}

/** Orthogonal wire between two ports, bending halfway across. */
function route(from: Point, to: Point): Point[] {
  const bend = (from[0] + to[0]) / 2;
  return [from, [bend, from[1]], [bend, to[1]], to];
}

export const wires = {
  shape: route(outPort("shape"), inPort("merge")),
  text: route(outPort("text"), inPort("merge")),
  merge: route(outPort("merge"), inPort("output")),
} as const;

/** The output card's preview of the finished frame. */
export const preview = { x: 1290, y: 650, scale: 0.4 } as const satisfies Pose;

/** Compiled passes stack in this order. */
export const passOrder = [
  "shape",
  "text",
  "merge",
  "output",
] as const satisfies readonly NodeName[];

export const rowPitch = 200;

export function passRow(index: number): Point {
  return [120, 150 + index * rowPitch];
}

/** The GPU render target: a 16 × 9 grid of 54 px tiles. */
export const target = { x: 528, y: 318, tile: 54, columns: 16, rows: 9 } as const;
export const targetPose = { x: target.x, y: target.y, scale: 0.9 } as const satisfies Pose;

/** A card's icon frame before compilation moves it; icons show the artwork at 0.1 scale. */
export function icon(name: NodeName) {
  return { x: nodes[name].x + iconX, y: nodes[name].y + 21, scale: 0.1 } satisfies Pose;
}

/** The hero square's centre inside an icon. */
export function iconSquare(name: NodeName): Point {
  const pose = icon(name);
  return [pose.x + 75.6, pose.y + 27.6];
}

export function polyline(points: readonly Point[]): string {
  return points.map(([x, y], index) => `${index ? "L" : "M"} ${x} ${y}`).join(" ");
}
