import type { Scalar } from "./scalar.js";

export interface Transform {
  readonly x: Scalar;
  readonly y: Scalar;
  readonly scaleX: Scalar;
  readonly scaleY: Scalar;
  readonly rotation: Scalar;
  readonly opacity: Scalar;
}
interface LayerBase extends Transform {
  readonly id: string;
  readonly color: `#${string}`;
}
export interface RectangleLayer extends LayerBase {
  readonly kind: "rectangle";
  readonly width: number;
  readonly height: number;
}
export interface TextLayer extends LayerBase {
  readonly kind: "text";
  readonly content: string;
  readonly font: "Geist" | "Geist Mono" | "Instrument Serif";
  readonly size: number;
  readonly weight: number;
}
export type Layer = RectangleLayer | TextLayer;
