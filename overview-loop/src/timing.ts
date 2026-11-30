/**
 * Frames each beat takes. The camera settles on a station every `beat` frames, `lag` after the
 * work there has begun. The pulse runs from encode to shape over `pulse`; after that a station
 * does its job over `work`, measured from its beat, and the work leaves for the next over
 * `glide`. Render prints a frame every `print` frames, and frames ride to the encoder at
 * `conveyor` pixels a frame.
 */
export const TIMING = {
  beat: 80,
  lag: 12,
  pulse: [22, 58],
  work: [-20, 20],
  glide: [24, 56],
  print: 8,
  conveyor: 12.5,
} as const;
