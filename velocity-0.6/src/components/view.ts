import type { Num } from "@lumiscia/lumen-shared";
import { pose, type Layer, type Raster } from "./layers.js";

export type Point = readonly [number, number];

/** A passage seen from outside: its pivot lands at `x`, `y`, turned `rotate` degrees and scaled. */
export interface View {
  readonly x: Num;
  readonly y: Num;
  readonly rotate: Num;
  readonly scale: Num;
}

/** A passage's own camera: a turn in degrees and a scale about its pivot. */
export interface Camera {
  readonly rotate: Num;
  readonly scale: Num;
}

export const still = (pivot: Point): View => ({ x: pivot[0], y: pivot[1], rotate: 0, scale: 1 });

const minus = (a: Num, b: number): Num => (typeof a === "number" ? a - b : a.sub(b));

/** `layer`, drawn in a passage about `pivot`, as `view` shows it. */
export const seen = (layer: Raster, pivot: Point, view: View): Layer =>
  pose(layer, {
    pivot,
    x: minus(view.x, pivot[0]),
    y: minus(view.y, pivot[1]),
    rotate: view.rotate,
    scale: view.scale,
  });

/** `layer` through a passage's camera, then as `view` shows the passage. */
export const filmed = (layer: Raster, pivot: Point, camera: Camera, view: View): Layer =>
  seen(pose(layer, { pivot, rotate: camera.rotate, scale: camera.scale }), pivot, view);
