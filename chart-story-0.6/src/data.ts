/** One tool's render speed. */
export interface Row {
  readonly name: string;
  /** Frames rendered per second over the whole run. */
  readonly fps: number;
}

/** What every row measured. */
export interface Measurement {
  readonly runs: number;
  /** Length of the rendered video in seconds, its height in pixels and its frame count. */
  readonly seconds: number;
  readonly height: number;
  readonly frames: number;
}

/**
 * This repository's benchmark run of 2026-11-10 (bench/output/runs/2026-11-10T22-11-08.020Z-62ad5243):
 * one cold run per tool of the same 60 s, 1920×1080, 30 fps workload of 1800 frames. Lumen took
 * 16.6 s, HyperFrames 86.8 s and Remotion 115.9 s.
 */
export const ROWS: readonly Row[] = [
  { name: "Lumen", fps: 108.1 },
  { name: "Remotion", fps: 15.5 },
  { name: "HyperFrames", fps: 20.7 },
];

export const MEASUREMENT: Measurement = { runs: 1, seconds: 60, height: 1080, frames: 1800 };

/** The one line of annotation, naming what was measured. */
export function caption({ runs, seconds, height, frames }: Measurement): string {
  const counted = runs === 1 ? "one run" : `${runs} runs`;
  return `frames rendered per second · ${counted} · ${seconds} s at ${height}p · ${frames} frames`;
}
