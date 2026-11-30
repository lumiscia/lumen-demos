/** Seconds. Each beat is caused by the one before it. */
export const beats = {
  fps: 30,
  duration: 10,
  plans: [0, 2.0, 2.9],
  launch: 0.45,
  flight: 0.5,
  compile: 0.95,
  fold: 4.5,
  lift: 4.7,
  liftDuration: 0.9,
  peel: 5.65,
  frameTwo: 6.7,
  frameThree: 7.95,
  close: 9.0,
} as const;
