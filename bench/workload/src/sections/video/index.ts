import { veoRainStreet, veoSerum, veoTrail } from "../../media.js";
import { colors } from "../../palette.js";
import { defineSection } from "../../section.js";
import type { Track } from "../../track.js";
export { easings, sample, segments } from "../../track.js";
export type { Ease, Key, Track } from "../../track.js";

export const spec = defineSection({
  id: "video",
  title: "Video",
  summary:
    "Thirty seconds of decoded 24 fps H.264 sampled at 30 fps: the background alternates between a landscape clip covering the frame and a centre-cropped portrait clip, crossfading three times, while a rounded picture-in-picture panel slides in and switches between full and half speed under flat type and shapes.",
  seconds: 30,
  media: [veoRainStreet, veoTrail, veoSerum],
  // Every run starts on a multiple of five output frames and a whole source frame, so multiples
  // of five land on whole source frames at either playback speed.
  stills: [0, 75, 165, 240, 405, 560, 645, 895],
});

export { colors } from "../../palette.js";

/**
 * A run of one source on screen. `start` and `frames` are output frames, `from` is the source
 * second the run opens on and `rate` its playback speed.
 */
export interface Run {
  readonly file: string;
  readonly start: number;
  readonly frames: number;
  readonly from: number;
  readonly rate: number;
}

/** A background run and the title shown over it. */
export interface Shot extends Run {
  readonly title: string;
}

/**
 * Full-frame footage, each source centre-cropped to cover the frame. Each run after the first
 * fades in over its first `crossfade` frames above the run before it, which ends as the fade
 * completes. Each title fades in with its run and out as the next run fades in.
 */
export const background = {
  crossfade: 30,
  runs: [
    { file: veoRainStreet.file, start: 0, frames: 180, from: 0, rate: 1, title: "Rain street" },
    { file: veoSerum.file, start: 150, frames: 270, from: 0, rate: 1, title: "Serum" },
    { file: veoRainStreet.file, start: 390, frames: 270, from: 0.5, rate: 1, title: "Crossing" },
    { file: veoSerum.file, start: 630, frames: 270, from: 0.5, rate: 1, title: "Dropper" },
  ] satisfies Shot[],
} as const;

/**
 * The trail clip in a rounded portrait panel that slides in from the right edge, then plays
 * back-to-back runs that switch between full and half speed. Runs cut; they never overlap.
 */
export const pip = {
  x: 1450,
  y: 220,
  width: 360,
  height: 640,
  radius: 28,
  enter: { start: 60, frames: 24, fromX: 1960 },
  runs: [
    { file: veoTrail.file, start: 60, frames: 120, from: 0, rate: 1 },
    { file: veoTrail.file, start: 180, frames: 120, from: 4, rate: 0.5 },
    { file: veoTrail.file, start: 300, frames: 120, from: 5.5, rate: 1 },
    { file: veoTrail.file, start: 420, frames: 150, from: 0, rate: 0.5 },
    { file: veoTrail.file, start: 570, frames: 150, from: 2.5, rate: 1 },
    { file: veoTrail.file, start: 720, frames: 180, from: 6.5, rate: 0.5 },
  ] satisfies Run[],
} as const;

/** Flat overlays composited over the footage, lowest first. */
export const overlays = {
  scrim: { x: 0, y: 760, width: 1920, height: 320, color: colors.ink, opacity: 0.45 },
  /** Grows from its left edge, eased out. */
  bar: { x: 110, y: 790, width: 420, height: 12, color: colors.lime, start: 15, frames: 30 },
  title: { font: "Instrument Serif", size: 128, x: 110, y: 820, color: colors.paper },
  /** Swings left and right across the top. */
  disc: {
    size: 64,
    y: 96,
    x: [
      { frame: 0, value: 110, ease: "inOutSine" },
      { frame: 300, value: 1300, ease: "inOutSine" },
      { frame: 600, value: 110, ease: "inOutSine" },
      { frame: 900, value: 1300 },
    ] satisfies Track,
    color: colors.orange,
  },
} as const;
