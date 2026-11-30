import { defineSection } from "../../section.js";
import type { Track } from "./track.js";
export { constant, easings, sample, segments } from "./track.js";
export type { Ease, Key, Track } from "./track.js";

export const spec = defineSection({
  id: "effects",
  title: "Effects",
  summary:
    "Ten seconds of generated per-pixel effects: a turning linear gradient and a drifting radial glow, a group of shapes and type under an animated Gaussian blur, shadowed cards, type masking a moving gradient, a circular wipe, and multiply and screen blends.",
  seconds: 10,
  stills: [0, 90, 150, 240],
});

export const colors = {
  paper: "#f2efe8",
  ink: "#0b0b0b",
  orange: "#ee5b24",
  blue: "#3347d8",
  lime: "#d7f071",
} as const;
export type Color = (typeof colors)[keyof typeof colors];

/** A gradient stop: an offset from 0 to 1 and a colour with its alpha from 0 to 1. */
export interface Stop {
  readonly offset: number;
  readonly color: Color;
  readonly alpha: number;
}
const stop = (offset: number, color: Color, alpha = 1): Stop => ({ offset, color, alpha });

/**
 * A square filled with a left-to-right linear gradient, turning about the frame's centre. It is
 * large enough to cover the frame at any angle.
 */
export const field = {
  size: 2400,
  stops: [stop(0, colors.paper), stop(0.5, colors.lime), stop(1, colors.paper)],
  rotation: [
    { frame: 0, value: -20 },
    { frame: 300, value: 40 },
  ] satisfies Track,
} as const;

/** A circle filled with a radial gradient fading to clear, drifting and breathing about its centre. */
export const glow = {
  size: 960,
  y: 330,
  stops: [stop(0, colors.orange), stop(1, colors.orange, 0)],
  x: [
    { frame: 0, value: 1380, ease: "inOutSine" },
    { frame: 150, value: 1560, ease: "inOutSine" },
    { frame: 300, value: 1380 },
  ] satisfies Track,
  scale: [
    { frame: 0, value: 0.85, ease: "inOutSine" },
    { frame: 150, value: 1.15, ease: "inOutSine" },
    { frame: 300, value: 0.85 },
  ] satisfies Track,
} as const;

/** Paper cards rising into place, each with a soft ink drop shadow. */
export const cards = {
  width: 200,
  height: 260,
  radius: 20,
  label: { font: "Geist Mono", size: 28, weight: 400, inset: 24 },
  /** Gaussian standard deviation in pixels; CSS writes it as a `box-shadow` blur of twice this. */
  shadow: { offsetY: 24, sigma: 24, opacity: 0.35 },
  items: [0, 1, 2].map((index) => ({
    label: `0${index + 1}`,
    x: 1140 + index * 240,
    y: [
      { frame: 20 + index * 12, value: 340, ease: "outCubic" },
      { frame: 50 + index * 12, value: 200 },
    ] satisfies Track,
  })),
} as const;

/** A gradient panel revealed by a circle growing from the middle of its left edge. */
export const wipe = {
  x: 1120,
  y: 640,
  width: 700,
  height: 340,
  stops: [stop(0, colors.blue), stop(1, colors.ink)],
  text: { content: "Wipe", font: "Instrument Serif", size: 160, x: 1180, y: 700 },
  /** The circle's centre, relative to the panel. */
  centre: { x: 0, y: 170 },
  radius: [
    { frame: 45, value: 0, ease: "inOutSine" },
    { frame: 135, value: 780 },
  ] satisfies Track,
} as const;

/** Type and shapes blurred together as one group. */
export const blur = {
  text: { content: "Soft focus", font: "Geist", size: 140, weight: 600, x: 110, y: 96 },
  shapes: [
    { kind: "ellipse", x: 110, y: 290, width: 120, height: 120, color: colors.orange },
    { kind: "rectangle", x: 260, y: 290, width: 120, height: 120, color: colors.blue },
    { kind: "rectangle", x: 410, y: 330, width: 300, height: 40, color: colors.lime },
  ],
  /** Gaussian standard deviation in pixels, as CSS `blur()` takes it. */
  sigma: [
    { frame: 30, value: 0, ease: "inOutSine" },
    { frame: 150, value: 40 },
    { frame: 180, value: 40, ease: "inOutSine" },
    { frame: 270, value: 0 },
  ] satisfies Track,
} as const;

/** Type used as an alpha mask over a repeating gradient that slides left by one period. */
export const mask = {
  text: { content: "Gradient", font: "Geist", size: 230, weight: 800, x: 100, y: 430 },
  period: 1200,
  stops: [
    stop(0, colors.orange),
    stop(1 / 3, colors.blue),
    stop(2 / 3, colors.lime),
    stop(1, colors.orange),
  ],
  offset: [
    { frame: 0, value: 0 },
    { frame: 300, value: -1200 },
  ] satisfies Track,
} as const;

/** Overlapping shapes: an ink square and a blue disc drawn normally, then multiply and screen discs. */
export const blend = {
  square: { x: 110, y: 720, size: 340, radius: 28, color: colors.ink },
  disc: { x: 330, y: 740, size: 300, color: colors.blue },
  multiply: {
    size: 300,
    color: colors.orange,
    y: 720,
    x: [
      { frame: 0, value: 420, ease: "inOutSine" },
      { frame: 150, value: 580, ease: "inOutSine" },
      { frame: 300, value: 420 },
    ] satisfies Track,
  },
  screen: {
    size: 260,
    color: colors.lime,
    x: 240,
    y: [
      { frame: 0, value: 800, ease: "inOutSine" },
      { frame: 150, value: 740, ease: "inOutSine" },
      { frame: 300, value: 800 },
    ] satisfies Track,
  },
} as const;

/** `#rrggbb` and an alpha from 0 to 1 as CSS `rgba()`. */
export function rgba(color: Color, alpha: number): string {
  const channel = (offset: number) => Number.parseInt(color.slice(offset, offset + 2), 16);
  return `rgba(${channel(1)},${channel(3)},${channel(5)},${alpha})`;
}

/** Stops as the CSS `<color-stop-list>` of a gradient. */
export const cssStops = (stops: readonly Stop[]): string =>
  stops.map((entry) => `${rgba(entry.color, entry.alpha)} ${entry.offset * 100}%`).join(",");
