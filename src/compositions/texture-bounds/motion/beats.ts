/** Seconds. Each beat is triggered by the previous one; there are no title holds. */
export const beats = {
  fps: 30,
  duration: 10,
  tilesIn: 0,
  elementsIn: 0.25,
  ghostsIn: 1.15,
  contract: 2.2,
  contractDuration: 1.4,
  absorb: 3.75,
  swap: 5.6,
  scatter: 5.85,
  expand: 6.75,
  expandDuration: 1.2,
  release: 8.1,
} as const;

/** Envelopes are measured at four instants per frame, covering a 180 degree shutter. */
export const sampleStep = 1 / (beats.fps * 4);
