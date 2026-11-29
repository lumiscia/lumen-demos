/**
 * The cut of the track the film plays, which is not in the repository: the film's length of the
 * track from 4.54096 s in, one bar before the drums, faded out over the last 1.25 bars.
 */
export const AUDIO = "output/track.wav";
/** Frames in a sixteenth note. The track runs at 170.1 beats a minute and the film at 60 frames a second. */
export const SIXTEENTH = 5.29104;

// Measured from the track: one string per bar of the film, one character per sixteenth, giving
// how hard the hit on that sixteenth is, 0 to 9.
const ACCENT = [
  "1111211111112111",
  "9636913656613132",
  "3431613656468141",
  "4271325757759133",
  "1446714544356131",
  "6111814657559151",
  "6764914857478136",
  "5877224517519169",
  "3566617618889147",
  "7111811828456121",
  "3131622368418156",
  "2151923847612162",
  "4214712124234392",
  "8152921928269165",
  "8125928318428147",
  "3874224958213181",
  "7333812172328231",
  "8111711435513151",
  "2111811535356111",
  "3125211645512112",
  "3115612131167121",
] as const;

export const BARS = ACCENT.length;

/** The film frame a sixteenth lands on, counted from the first frame. */
export function at(sixteenth: number): number {
  return Math.round(sixteenth * SIXTEENTH);
}

export const FRAMES = at(BARS * 16);

/** A shot's place in the track. Frames inside a shot count from its own first frame. */
export interface Clock {
  /** Sixteenths from the start of the film to the start of the shot. */
  readonly from: number;
  readonly sixteenths: number;
  readonly start: number;
  readonly frames: number;
}

export function clock(from: number, sixteenths: number): Clock {
  const start = at(from);
  return { from, sixteenths, start, frames: at(from + sixteenths) - start };
}

/** The frame of the shot that a sixteenth lands on; 4 is its second beat, 16 its second bar. */
export function beat(t: Clock, sixteenth: number): number {
  return at(t.from + sixteenth) - t.start;
}

export interface Hit {
  /** Sixteenths after the start of the shot. */
  readonly six: number;
  /** Frames after the start of the shot. */
  readonly frame: number;
}

/** The hits of at least `min` between two sixteenths of the shot, in order. */
export function hits(t: Clock, min = 5, from = 0, to = t.sixteenths): readonly Hit[] {
  const list: Hit[] = [];
  for (let six = Math.ceil(from); six < to; six += 1) {
    const k = t.from + six;
    if (Number(ACCENT[Math.floor(k / 16)]?.[k % 16] ?? 0) >= min) {
      list.push({ six, frame: beat(t, six) });
    }
  }
  return list;
}

/** The frames of the hits of at least `min` between two sixteenths of the shot. */
export function hitFrames(t: Clock, min = 5, from = 0, to = t.sixteenths): readonly number[] {
  return hits(t, min, from, to).map((hit) => hit.frame);
}

/** Every `step` sixteenths between two sixteenths of the shot, as frames. */
export function every(t: Clock, step: number, from = 0, to = t.sixteenths): readonly number[] {
  const list: number[] = [];
  for (let six = from; six < to; six += step) {
    list.push(beat(t, six));
  }
  return list;
}
