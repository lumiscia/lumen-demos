import { palette } from "../../theme.js";
import { beats } from "../timing.js";
import * as signal from "./signal.js";
import type { Signal } from "./signal.js";

/** Ink extent around the anchor, before scale and rotation. */
export interface Extent {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export type ElementId = "shape" | "text" | "transform";

/** One of the three layers: a striped square, the type "Ag" and a striped disc. */
export interface Element {
  readonly id: ElementId;
  readonly color: `#${string}`;
  readonly outline: "rectangle" | "ellipse";
  readonly extent: Extent;
  /** The point its position places and its rotation and scale turn about, from its top left. */
  readonly anchor: readonly [number, number];
  readonly x: Signal;
  readonly y: Signal;
  readonly angle: Signal;
  readonly scaleX: Signal;
  readonly scaleY: Signal;
}

/** "Ag" in Instrument Serif at 260px, measured from the font outlines and the rendered ink. */
export const glyph = {
  size: 260,
  anchor: [109, 190],
  extent: { left: -116, top: -132, right: 116, bottom: 122 },
} as const;

/** Pops in with overshoot after `start`; spins from `spin` degrees into its own rhythm. */
function entry(start: number, spin: number) {
  const pop = signal.ease("out_back", start, 0.6);
  const settle = signal.lerp(spin, 0, signal.ease("out_cubic", start, 0.75));
  return { pop, settle };
}

const a = entry(beats.elementsIn, -90);
const b = entry(beats.elementsIn + 0.15, 70);
const c = entry(beats.elementsIn + 0.3, -60);
const squash = signal.sine(0.13, 2);

export const elements: readonly Element[] = [
  {
    id: "shape",
    color: palette.orange,
    outline: "rectangle",
    extent: { left: -110, top: -110, right: 110, bottom: 110 },
    anchor: [110, 110],
    x: signal.sum(signal.constant(420), signal.sine(64, 2.1)),
    y: signal.sum(signal.constant(650), signal.sine(36, 1.7, Math.PI / 2)),
    angle: signal.sum(signal.sine(18, 1.5), a.settle),
    scaleX: a.pop,
    scaleY: a.pop,
  },
  {
    id: "text",
    color: palette.ink,
    outline: "rectangle",
    extent: glyph.extent,
    anchor: glyph.anchor,
    x: signal.sum(signal.constant(960), signal.sine(52, 1.8, 1)),
    y: signal.sum(signal.constant(640), signal.sine(32, 2.1, Math.PI / 2)),
    angle: signal.sum(signal.sine(11, 1.6, 1), b.settle),
    scaleX: b.pop,
    scaleY: b.pop,
  },
  {
    id: "transform",
    color: palette.blue,
    outline: "ellipse",
    extent: { left: -120, top: -120, right: 120, bottom: 120 },
    anchor: [120, 120],
    x: signal.sum(signal.constant(1500), signal.sine(60, 1.9, 2)),
    y: signal.sum(signal.constant(650), signal.sine(34, 1.6, Math.PI / 2)),
    angle: signal.sum(signal.rate(34), c.settle),
    scaleX: signal.product(c.pop, signal.sum(signal.constant(1), squash)),
    scaleY: signal.product(c.pop, signal.difference(signal.constant(1), squash)),
  },
];

/** The element whose bounds the renderer can't know, so its texture falls back to full frame. */
export const unknown: ElementId = "text";

export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly scaleX: number;
  readonly scaleY: number;
}

export function pose(element: Element, seconds: number): Pose {
  return {
    x: element.x.at(seconds),
    y: element.y.at(seconds),
    angle: element.angle.at(seconds),
    scaleX: element.scaleX.at(seconds),
    scaleY: element.scaleY.at(seconds),
  };
}
