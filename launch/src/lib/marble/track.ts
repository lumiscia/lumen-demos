/** A point the ball's centre passes, in pixels. */
export type Point = readonly [x: number, y: number];

export const BALL_R = 32;
export const RAIL = 20;

/** A straight of `length`, or an arc of `deg` degrees about a centre `radius` away. */
export type Step = readonly ["fwd", length: number] | readonly ["arc", radius: number, deg: number];

/** Where one step of a track ends, and the centre of its arc. */
export interface Leg {
  readonly end: number;
  readonly centre?: Point;
}

export interface Track {
  readonly pts: readonly Point[];
  readonly legs: readonly Leg[];
}

const radians = (deg: number) => deg * (Math.PI / 180);

export const fwd = (length: number): Step => ["fwd", length];
/** Positive degrees turn clockwise on screen. */
export const arc = (radius: number, deg: number): Step => ["arc", radius, deg];

/** The line the ball's centre follows, laid from straights and arcs that always meet smoothly. */
export function lay(start: Point, deg: number, steps: readonly Step[]): Track {
  const pts: Point[] = [start];
  const legs: Leg[] = [];
  let th = radians(deg);
  for (const step of steps) {
    const [x, y] = pts[pts.length - 1]!;
    if (step[0] === "fwd") {
      const length = step[1];
      const n = Math.max(1, Math.trunc(length / 4));
      for (let i = 1; i <= n; i++) {
        pts.push([x + (Math.cos(th) * length * i) / n, y + (Math.sin(th) * length * i) / n]);
      }
      legs.push({ end: pts.length - 1 });
      continue;
    }
    const [, radius, turn] = step;
    const sgn = turn > 0 ? 1 : -1;
    const cx = x - sgn * radius * Math.sin(th);
    const cy = y + sgn * radius * Math.cos(th);
    const n = Math.max(2, Math.trunc((Math.abs(radians(turn)) * radius) / 4));
    for (let i = 1; i <= n; i++) {
      const a = th + (radians(turn) * i) / n;
      pts.push([cx + sgn * radius * Math.sin(a), cy - sgn * radius * Math.cos(a)]);
    }
    th += radians(turn);
    legs.push({ end: pts.length - 1, centre: [cx, cy] });
  }
  return { pts, legs };
}

/** Path data for the track under a centre line: the line pushed out by the ball's radius. */
export function rail(pts: readonly Point[], side: number): string {
  const off = side * (BALL_R + RAIL / 2);
  const out = [];
  for (let i = 0; i < pts.length; i += 2) {
    const [ax, ay] = pts[Math.max(0, i - 1)]!;
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)]!;
    const d = Math.hypot(bx - ax, by - ay);
    const [x, y] = pts[i]!;
    out.push(`${(x - (off * (by - ay)) / d).toFixed(1)} ${(y + (off * (bx - ax)) / d).toFixed(1)}`);
  }
  return `M ${out.join(" L ")}`;
}
