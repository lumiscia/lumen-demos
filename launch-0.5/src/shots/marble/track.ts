/** A point the ball's centre passes, in pixels. */
export type Point = readonly [x: number, y: number];
/** Time in seconds and the ball's centre at that time. */
export type Sample = readonly [t: number, x: number, y: number];

export const GRAV = 3744;
export const BALL_R = 32;
export const RAIL = 20;

const radians = (deg: number) => deg * (Math.PI / 180);

/** Lays out the line the ball's centre follows, from straights and arcs that always meet smoothly. */
export class Turtle {
  readonly pts: Point[];
  #th: number;
  centre: Point = [0, 0];

  constructor(x: number, y: number, deg: number) {
    this.pts = [[x, y]];
    this.#th = radians(deg);
  }

  get last(): number {
    return this.pts.length - 1;
  }

  fwd(length: number): this {
    const [x, y] = this.pts[this.last]!;
    const n = Math.max(1, Math.trunc(length / 4));
    for (let i = 1; i <= n; i++) {
      this.pts.push([
        x + (Math.cos(this.#th) * length * i) / n,
        y + (Math.sin(this.#th) * length * i) / n,
      ]);
    }
    return this;
  }

  /** An arc; positive degrees turn clockwise on screen. `centre` is left at the arc's centre. */
  turn(radius: number, deg: number): this {
    const sgn = deg > 0 ? 1 : -1;
    const [x, y] = this.pts[this.last]!;
    const cx = x - sgn * radius * Math.sin(this.#th);
    const cy = y + sgn * radius * Math.cos(this.#th);
    const n = Math.max(2, Math.trunc((Math.abs(radians(deg)) * radius) / 4));
    for (let i = 1; i <= n; i++) {
      const th = this.#th + (radians(deg) * i) / n;
      this.pts.push([cx + sgn * radius * Math.sin(th), cy - sgn * radius * Math.cos(th)]);
    }
    this.#th += radians(deg);
    this.centre = [cx, cy];
    return this;
  }
}

/**
 * Runs the ball along a centre line, trading height for speed. Returns its exit velocity and the
 * time it reached each vertex.
 */
export function roll(
  trace: Sample[],
  pts: readonly Point[],
  speed: number,
  drag = 0,
  dt = 1 / 600,
) {
  let t = trace.length > 0 ? trace[trace.length - 1]![0] : 0;
  const y0 = pts[0]![1];
  let [s, i, into] = [0, 0, 0];
  const times = [t];
  let [ax, ay] = pts[0]!;
  let [bx, by] = pts[1]!;
  let seg = Math.hypot(bx - ax, by - ay);
  for (;;) {
    const u = into / seg;
    const y = ay + (by - ay) * u;
    trace.push([t, ax + (bx - ax) * u, y]);
    const v = Math.sqrt(Math.max(200 * 200, speed * speed + 2 * GRAV * (y - y0) - 2 * drag * s));
    [s, into, t] = [s + v * dt, into + v * dt, t + dt];
    while (into >= seg) {
      into -= seg;
      i += 1;
      times.push(t);
      if (i === pts.length - 1) {
        return { vx: (v * (bx - ax)) / seg, vy: (v * (by - ay)) / seg, times };
      }
      [ax, ay] = pts[i]!;
      [bx, by] = pts[i + 1]!;
      seg = Math.hypot(bx - ax, by - ay);
    }
  }
}

/** Free flight until the ball comes back down to `floor`. Returns the landing velocity and the apex. */
export function fly(trace: Sample[], vx: number, vy: number, floor: number, dt = 1 / 600) {
  let [t, x, y] = trace[trace.length - 1]!;
  let apex: Sample = [t, x, y];
  while (!(vy > 0 && y >= floor)) {
    [t, vy] = [t + dt, vy + GRAV * dt];
    [x, y] = [x + vx * dt, y + vy * dt];
    if (vy <= 0) apex = [t, x, y];
    trace.push([t, x, y]);
  }
  return { vx, vy, apex };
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
