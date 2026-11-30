export const FPS = 30;
export const DURATION = 60;

/** Film seconds where one stage hands its objects to the next. */
export const beats = {
  explode: 2.8,
  land: 4.0,
  wires: 5.0,
  compile: 10.8,
  extend: 11.9,
  execute: 14.4,
  submit: 19.2,
  bar: 20.3,
  gpu: 20.7,
  render: 21.8,
  readback: 30.0,
  encode: 33.6,
  file: 46.0,
  unfold: 48.4,
  play: 49.6,
  collapse: 54.0,
  rest: 59.2,
  lift: 59.2,
} as const;

/** When each graph card unfolds around its icon. */
export const opens = { shape: 3.35, text: 3.5, merge: 3.85, output: 4.0 } as const;

/** Frames carried through readback and the encoder; the first six were rendered on screen. */
export const FRAME_COUNT = 16;
