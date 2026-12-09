import { sheenChair } from "../../media.js";
import { colors as palette } from "../../palette.js";
import type { Color as PaletteColor } from "../../palette.js";
import type { Track } from "../../track.js";

export type Vec3 = readonly [number, number, number];
export type ShapeKind = "box" | "sphere" | "cylinder" | "torus";

export { colors as palette } from "../../palette.js";
export type { Color as PaletteColor } from "../../palette.js";

/**
 * Directional lights shine along their own −Z after `rotation`, in degrees, turned about Y, then X.
 * Intensities follow three.js units: a light of intensity π on a surface facing it shows the
 * surface's base colour.
 */
export interface DirectionalLight {
  readonly rotation: Vec3;
  readonly intensity: number;
}

/** A primitive circling the chair, placed by `primitivePose`. Angles in degrees, times in seconds. */
export interface Primitive {
  readonly shape: ShapeKind;
  readonly color: PaletteColor;
  /** Uniform size: the box's edge, the sphere's and cylinder's diameter, the torus's outer diameter. */
  readonly size: number;
  readonly radius: number;
  readonly phase: number;
  /** Degrees a second around the chair. */
  readonly orbit: number;
  readonly height: number;
  readonly bob: number;
  readonly bobPeriod: number;
  /** Degrees a second about X and Y. */
  readonly spin: readonly [number, number];
  readonly enter: number;
}

/** World units are metres, Y up; the chair stands at the origin facing +Z. */
export const scene = {
  background: palette.paper,
  ground: { size: 40, color: palette.paper, roughness: 0.9 },
  chair: { file: sheenChair.file },
  text: {
    content: "BENCH",
    font: "Geist",
    /** Geist's default instance, the outlines every engine reads without applying variations. */
    weight: 400,
    /** The em square's height in metres. */
    size: 1.25,
    /** Total thickness along Z, centred on `position`, bevel included. */
    depth: 0.4,
    /** Rounded in from the outline and from the front and back faces. */
    bevel: 0.03,
    bevelSegments: 3,
    /** The text's horizontal centre on its baseline. */
    position: [0, 0, -2.4] as Vec3,
    color: palette.blue,
    roughness: 0.4,
  },
  material: { roughness: 0.45, metallic: 0 },
  lights: {
    key: {
      rotation: [-50, -35, 0],
      intensity: 2.4,
      /** Shadow edge blur in metres. */
      shadowSoftness: 0.03,
      /** The three.js shadow camera: half its square's side in metres about the origin, and its map. */
      shadowExtent: 4.5,
      shadowMapSize: 2048,
    },
    fill: { rotation: [-20, 50, 0], intensity: 0.8 } satisfies DirectionalLight,
    ambient: { intensity: 0.9 },
  },
  camera: {
    fov: 32,
    near: 0.1,
    far: 100,
    target: [0, 0.4, 0] as Vec3,
    radius: 3.8,
    /** Azimuth about Y in degrees, 0 on +Z: a sweep across the front, then back and forth. */
    azimuth: [
      { frame: 0, value: -90, ease: "inOutSine" },
      { frame: 300, value: 90, ease: "inOutSine" },
      { frame: 600, value: -45, ease: "inOutSine" },
      { frame: 900, value: 60 },
    ] satisfies Track,
    /** Crane height in metres, keyed with the azimuth. */
    height: [
      { frame: 0, value: 0.75, ease: "inOutSine" },
      { frame: 300, value: 1.65, ease: "inOutSine" },
      { frame: 600, value: 0.95, ease: "inOutSine" },
      { frame: 900, value: 1.45 },
    ] satisfies Track,
  },
  /** How long each primitive takes to scale in from `enter`. */
  enterDuration: 0.7,
} as const;

export const primitives: readonly Primitive[] = [
  {
    shape: "box",
    color: palette.orange,
    size: 0.26,
    radius: 1.15,
    phase: 0,
    orbit: 18,
    height: 0.36,
    bob: 0.06,
    bobPeriod: 3.2,
    spin: [40, 60],
    enter: 0.2,
  },
  {
    shape: "sphere",
    color: palette.blue,
    size: 0.24,
    radius: 1.35,
    phase: 45,
    orbit: -14,
    height: 0.85,
    bob: 0.1,
    bobPeriod: 4,
    spin: [0, 30],
    enter: 0.38,
  },
  {
    shape: "cylinder",
    color: palette.lime,
    size: 0.22,
    radius: 1.55,
    phase: 90,
    orbit: 16,
    height: 0.55,
    bob: 0.08,
    bobPeriod: 3.6,
    spin: [50, 20],
    enter: 0.56,
  },
  {
    shape: "torus",
    color: palette.ink,
    size: 0.36,
    radius: 1.2,
    phase: 135,
    orbit: -20,
    height: 1.05,
    bob: 0.1,
    bobPeriod: 4.4,
    spin: [70, 40],
    enter: 0.74,
  },
  {
    shape: "box",
    color: palette.blue,
    size: 0.2,
    radius: 1.5,
    phase: 180,
    orbit: 22,
    height: 1.2,
    bob: 0.08,
    bobPeriod: 3,
    spin: [30, 80],
    enter: 0.92,
  },
  {
    shape: "sphere",
    color: palette.orange,
    size: 0.18,
    radius: 1.05,
    phase: 225,
    orbit: -18,
    height: 0.95,
    bob: 0.07,
    bobPeriod: 3.4,
    spin: [0, 45],
    enter: 1.1,
  },
  {
    shape: "cylinder",
    color: palette.ink,
    size: 0.24,
    radius: 1.4,
    phase: 270,
    orbit: 14,
    height: 0.32,
    bob: 0.05,
    bobPeriod: 3.8,
    spin: [20, 50],
    enter: 1.28,
  },
  {
    shape: "torus",
    color: palette.lime,
    size: 0.34,
    radius: 1.6,
    phase: 315,
    orbit: -16,
    height: 0.75,
    bob: 0.09,
    bobPeriod: 4.2,
    spin: [60, 30],
    enter: 1.46,
  },
];
