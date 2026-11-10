import { palette } from "../../src/shared/design/palette.js";
import { beats } from "./beats.js";
import { constant, ease, lerp, product, rate, sine, sum } from "./signal.js";
import type { Signal } from "./signal.js";

/** Ink extent around the anchor, before scale and rotation. */
export interface Extent {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
export interface Element {
  readonly id: "shape" | "text" | "transform";
  readonly color: `#${string}`;
  readonly outline: "rectangle" | "ellipse";
  readonly extent: Extent;
  readonly x: Signal;
  readonly y: Signal;
  readonly angle: Signal;
  readonly scaleX: Signal;
  readonly scaleY: Signal;
}

const square = { left: -110, top: -110, right: 110, bottom: 110 } as const;
/** "Ag" in Instrument Serif at 260px, measured from the font outlines and the rendered ink. */
export const glyph = {
  size: 260,
  anchor: [109, 190] as const,
  extent: { left: -116, top: -132, right: 116, bottom: 122 },
} as const;
const disc = { left: -120, top: -120, right: 120, bottom: 120 } as const;

/** Pops in with overshoot after `start`; spins from `spin` degrees into its own rhythm. */
function entry(start: number, spin: number) {
  const pop = ease("out_back", start, 0.6);
  const settle = lerp(spin, 0, ease("out_cubic", start, 0.75));
  return { pop, settle };
}

export const elements: readonly Element[] = (() => {
  const a = entry(beats.elementsIn, -90);
  const b = entry(beats.elementsIn + 0.15, 70);
  const c = entry(beats.elementsIn + 0.3, -60);
  const squash = sine(0.13, 2);
  return [
    {
      id: "shape",
      color: palette.orange,
      outline: "rectangle",
      extent: square,
      x: sum(constant(420), sine(64, 2.1)),
      y: sum(constant(650), sine(36, 1.7, Math.PI / 2)),
      angle: sum(sine(18, 1.5), a.settle),
      scaleX: a.pop,
      scaleY: a.pop,
    },
    {
      id: "text",
      color: palette.ink,
      outline: "rectangle",
      extent: glyph.extent,
      x: sum(constant(960), sine(52, 1.8, 1)),
      y: sum(constant(640), sine(32, 2.1, Math.PI / 2)),
      angle: sum(sine(11, 1.6, 1), b.settle),
      scaleX: b.pop,
      scaleY: b.pop,
    },
    {
      id: "transform",
      color: palette.blue,
      outline: "ellipse",
      extent: disc,
      x: sum(constant(1500), sine(60, 1.9, 2)),
      y: sum(constant(650), sine(34, 1.6, Math.PI / 2)),
      angle: sum(rate(34), c.settle),
      scaleX: product(c.pop, sum(constant(1), squash)),
      scaleY: product(c.pop, sum(constant(1), product(constant(-1), squash))),
    },
  ];
})();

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
