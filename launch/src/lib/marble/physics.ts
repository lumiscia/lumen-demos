import type { Point } from "./track.js";

/** Time in seconds and the ball's centre at that time. */
export type Sample = readonly [t: number, x: number, y: number];

const GRAV = 3744;

/**
 * Runs the ball along a centre line, trading height for speed, and appends its path to `trace`.
 * Returns its exit velocity and the time it reached each vertex.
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

/**
 * Free flight until the ball comes back down to `floor`, appended to `trace`. Returns the landing
 * velocity and the apex.
 */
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
