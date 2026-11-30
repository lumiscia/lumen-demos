import { veoRainStreet, veoSerum, veoTrail } from "../../media.js";
import { defineSection } from "../../section.js";

export const spec = defineSection({
  id: "video",
  title: "Video",
  summary:
    "Ten seconds of decoded 24 fps H.264 sampled at 30 fps: a landscape clip covering the frame crossfades into a centre-cropped portrait clip, while a rounded picture-in-picture panel slides in and drops to half speed under flat type and shapes.",
  seconds: 10,
  media: [veoRainStreet, veoTrail, veoSerum],
  // Multiples of five land on whole source frames at 24 fps, at either playback speed.
  stills: [0, 75, 165, 240, 295],
});

export const colors = {
  paper: "#f2efe8",
  ink: "#0b0b0b",
  orange: "#ee5b24",
  lime: "#d7f071",
} as const;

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

/** The background: the street clip covers the frame, then the serum clip, centre-cropped, fades in over it. */
export const background = {
  street: { file: veoRainStreet.file, start: 0, frames: 180, from: 0, rate: 1 },
  serum: { file: veoSerum.file, start: 150, frames: 150, from: 0, rate: 1 },
  crossfade: { start: 150, frames: 30 },
} as const;

/**
 * The trail clip in a rounded portrait panel that slides in from the right edge, playing at full
 * speed and then at half speed from its fourth second.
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
  ] satisfies Run[],
} as const;

/** Flat overlays composited over the footage, lowest first. */
export const overlays = {
  scrim: { x: 0, y: 760, width: 1920, height: 320, color: colors.ink, opacity: 0.45 },
  /** Grows from its left edge, eased out. */
  bar: { x: 110, y: 790, width: 420, height: 12, color: colors.lime, start: 15, frames: 30 },
  /** The first title fades out as the second fades in, over the crossfade. */
  titles: [
    { content: "Rain street", fadeIn: false },
    { content: "Serum", fadeIn: true },
  ],
  title: { font: "Instrument Serif", size: 128, x: 110, y: 820, color: colors.paper },
  /** Travels left to right over the whole section, at a constant speed. */
  disc: { size: 64, y: 96, fromX: 110, toX: 1300, color: colors.orange },
} as const;
