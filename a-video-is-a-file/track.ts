import { expr, frame, key, keyframes, type Expr, type Key } from "@lumiscia/lumen-shared";

/**
 * The cut of the track the film plays, which is not in the repository: the film's length of the
 * track from `TRACK_START`, faded out over the last `FADE_BARS` bars.
 */
export const AUDIO = "output/a-video-is-a-file/track.wav";
/** Seconds into the track that the film starts: one bar before the drums come in. */
export const TRACK_START = 4.54096;
/** Frames in a sixteenth note. The track runs at 170.1 beats a minute and the film at 60 frames a second. */
export const SIXTEENTH = 5.29104;
/** Bars the sound takes to fade out at the end. */
export const FADE_BARS = 1.25;

// Measured from the track: one string per bar of the film, one character per sixteenth. `ACCENT`
// is how hard the hit on that sixteenth is, 0 to 9, and `KICK` marks the ones with a kick drum.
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
const KICK = [
  "....K.......K...",
  "KK.....K.K..K.KK",
  "...........KK...",
  "..K...K.....K...",
  "...KK...KK.KK...",
  "K......K.K.KK.K.",
  "...........KK...",
  ".KKK..K.....K...",
  "....K....KKKK...",
  "K...K...KK.K..K.",
  "...............K",
  "K.....K..K..K.KK",
  ".K......K.K.K...",
  "K......KKKKKK.KK",
  "......K....KK.KK",
  "K..K..K.....K.K.",
  "KK..K...KK..KK..",
  ".......K.K..K.K.",
  "...........KK...",
  "K.KK........K..K",
  "...KK...K..KK...",
] as const;

export const BARS = ACCENT.length;

/** The film frame a sixteenth lands on, counted from the first frame. */
export function at(sixteenth: number): number {
  return Math.round(sixteenth * SIXTEENTH);
}

export interface Hit {
  /** Sixteenths after the start of the shot. */
  readonly six: number;
  /** Frames after the start of the shot. */
  readonly frame: number;
  /** 0 to 9. */
  readonly accent: number;
  readonly kick: boolean;
}

/** A shot's place in the track: frames inside it are counted from its own first frame. */
export class Clock {
  /** Sixteenths from the start of the film to the start of the shot. */
  readonly from: number;
  readonly sixteenths: number;
  readonly start: number;
  readonly frames: number;

  constructor(from: number, sixteenths: number) {
    this.from = from;
    this.sixteenths = sixteenths;
    this.start = at(from);
    this.frames = at(from + sixteenths) - this.start;
  }

  /** The frame of the shot that a sixteenth lands on; 4 is its second beat, 16 its second bar. */
  f(sixteenth: number): number {
    return at(this.from + sixteenth) - this.start;
  }

  /** The hits of at least `min` between two sixteenths of the shot, in order. */
  hits(min = 5, from = 0, to = this.sixteenths): readonly Hit[] {
    const list: Hit[] = [];
    for (let six = Math.ceil(from); six < to; six += 1) {
      const k = this.from + six;
      const bar = Math.floor(k / 16);
      const accent = Number(ACCENT[bar]?.[k % 16] ?? 0);
      if (accent >= min) {
        list.push({ six, frame: this.f(six), accent, kick: KICK[bar]?.[k % 16] === "K" });
      }
    }
    return list;
  }

  /** Every `step` sixteenths between two sixteenths of the shot, as frames. */
  every(step: number, from = 0, to = this.sixteenths): readonly number[] {
    const list: number[] = [];
    for (let six = from; six < to; six += step) {
      list.push(this.f(six));
    }
    return list;
  }
}

/** Jumps to `peak` on each of `frames` and falls back to 0 over `decay` frames. */
export function pulse(frames: readonly number[], decay: number, peak = 1): Expr<number> {
  const keys: Expr<Key<number>>[] = [];
  [...frames]
    .sort((a, b) => a - b)
    .forEach((hit, i, sorted) => {
      keys.push(key(hit, peak, "out_cubic"));
      if (hit + decay < (sorted[i + 1] ?? Infinity)) {
        keys.push(key(hit + decay, 0, "hold"));
      }
    });
  return keyframes(frame, key(-1, 0, "hold"), ...keys);
}

/** Counts the `frames` that have passed: 0 before the first, then 1, 2 and so on. */
export function count(frames: readonly number[]): Expr<number> {
  return keyframes(
    frame,
    "hold",
    key(-1, 0),
    ...[...frames].sort((a, b) => a - b).map((hit, i) => key(hit, i + 1)),
  );
}

/** `values[i]` from `frames[i]` until the next. Before the first frame it is `values[0]`. */
export function steps(frames: readonly number[], values: readonly number[]): Expr<number> {
  return keyframes(
    frame,
    "hold",
    key(-1, values[0] ?? 0),
    ...frames.map((hit, i) => key(hit, values[i] ?? 0)),
  );
}

/** `steps` for text, which keys can't hold. */
export function words(frames: readonly number[], values: readonly string[]): Expr<string> {
  const source = values.reduceRight(
    (rest, value, i) =>
      rest === "" ? quoted(value) : `if(frame < ${frames[i + 1] ?? 0}, ${quoted(value)}, ${rest})`,
    "",
  );
  return expr<string>(source);
}

function quoted(text: string): string {
  return `'${text.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`;
}
