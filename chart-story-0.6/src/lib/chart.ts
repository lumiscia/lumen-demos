import type { Row } from "../data.js";
import { BEAT } from "../theme.js";

/** Chart space: bars run along +x from the baseline at x = 0, one row every `PITCH` down. */
export const LENGTH = 1500;
export const THICKNESS = 100;
export const PITCH = 190;
/** From a bar's tip to its labels. */
export const GAP = 34;
export const NUMERAL_SIZE = 132;
export const NAME_SIZE = 46;
/** Bricolage Grotesque's tabular digit and full stop, in ems. */
const DIGIT = 0.58;
const STOP = 0.246;

/** A row placed on the chart. */
export interface Bar {
  readonly name: string;
  readonly fps: number;
  /** Order from the top, which is also rank: 0 is the fastest. */
  readonly rank: number;
  readonly y: number;
  readonly length: number;
  /** When it starts sliding out, and for how many frames. */
  readonly start: number;
  readonly frames: number;
  readonly leader: boolean;
}

export interface Chart {
  readonly bars: readonly Bar[];
  readonly leader: Bar;
  /** The bar that finishes second, whose tip the opening framing watches. */
  readonly runnerUp: Bar;
  /** Height from the top bar's centre to the bottom bar's centre, and the middle between. */
  readonly span: number;
  readonly middle: number;
}

/** The number as it is printed, to one decimal. */
export const printed = (fps: number): string => fps.toFixed(1);

/** Width of a printed number at the numeral size. */
export function numeralWidth(fps: number): number {
  const text = printed(fps);
  const stops = [...text].filter((char) => char === ".").length;
  return NUMERAL_SIZE * (DIGIT * (text.length - stops) + STOP * stops);
}

/** Frames a bar takes to slide out: short bars finish early, the longest runs on for beats. */
const growth = (share: number): number => Math.round(BEAT * (1.75 + 4.75 * share));

export function chart(rows: readonly Row[]): Chart {
  if (rows.length === 0) throw new Error("The chart needs at least one row.");
  const sorted = [...rows].sort((a, b) => b.fps - a.fps);
  const top = sorted[0]?.fps ?? 1;
  const bars = sorted.map((row, rank): Bar => {
    const share = row.fps / top;
    return {
      name: row.name,
      fps: row.fps,
      rank,
      y: rank * PITCH,
      length: LENGTH * share,
      start: -16,
      frames: growth(share),
      leader: rank === 0,
    };
  });
  const leader = bars[0] as Bar;
  const span = (bars.length - 1) * PITCH;
  return { bars, leader, runnerUp: bars[1] ?? leader, span, middle: span / 2 };
}
