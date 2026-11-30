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
/** Every layer pivots on its top-left corner, matching CSS `transform-origin: 0 0`. */
export interface RectangleLayer extends LayerBase {
  readonly kind: "rectangle";
  readonly width: number;
  readonly height: number;
  readonly radius?: number;
}
export interface EllipseLayer extends LayerBase {
  readonly kind: "ellipse";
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
export type Layer = RectangleLayer | EllipseLayer | TextLayer;
