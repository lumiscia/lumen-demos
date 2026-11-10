import { FPS } from "../../palette.js";
import { fly, rail, roll, Turtle, type Point, type Sample } from "./track.js";

/** A moment of the run: where it happens and the film frame it happens on. */
export interface Beat {
  readonly x: number;
  readonly y: number;
  readonly frame: number;
}

export interface Run {
  readonly length: number;
  /** `key(..)` arguments for the ball's centre on every frame. */
  readonly keys: string;
  readonly railA: string;
  readonly railB: string;
  readonly loop: Beat;
  readonly first: number;
  readonly apex: Beat;
  readonly pad: Beat;
  readonly turn: Beat;
  readonly chimes: readonly Beat[];
  readonly chimeRail: readonly [Point, Point];
  readonly cup: Beat;
}

const beat = ([t, x, y]: Sample): Beat => ({ x, y, frame: t * FPS });

/** Simulates the marble run once: where the ball is on every frame, and when it reaches each piece. */
function simulate(): Run {
  const trace: Sample[] = [];
  const a = new Turtle(-60, 76, 34).fwd(400).turn(160, -34).fwd(110);
  a.turn(115, -360);
  const [loop, loopOut] = [a.centre, a.last];
  a.fwd(110).turn(170, -32);
  const upper = roll(trace, a.pts, 540);
  const hop = fly(trace, upper.vx, upper.vy, 520);
  const pad = trace[trace.length - 1]!;
  const spring = fly(trace, 600, -984, 650);
  const [, x, y] = trace[trace.length - 1]!;
  const heading = Math.atan2(spring.vy, spring.vx) * (180 / Math.PI);
  const b = new Turtle(x, y, heading).turn(150, 176 - heading);
  const [turnEnd, turn] = [b.last, b.centre];
  b.fwd(1000);
  const flatEnd = b.last;
  b.turn(150, 84);
  const lower = roll(trace, b.pts, Math.hypot(spring.vx, spring.vy), 360);
  fly(trace, lower.vx, lower.vy, 640);
  const cup = trace[trace.length - 1]!;

  const at = (time: number): Point => {
    let lo = 0;
    let hi = trace.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (time < trace[mid]![0]) hi = mid;
      else lo = mid + 1;
    }
    if (lo >= trace.length) return [trace[trace.length - 1]![1], trace[trace.length - 1]![2]];
    const [t1, x1, y1] = trace[Math.max(0, lo - 1)]!;
    const [t2, x2, y2] = trace[lo]!;
    const u = t2 > t1 ? (time - t1) / (t2 - t1) : 0;
    return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u];
  };

  const length = Math.ceil(cup[0] * FPS) + 38;
  const stamps = [...new Set([...Array.from({ length }, (_, f) => f), pad[0] * FPS, cup[0] * FPS])];
  stamps.sort((p, q) => p - q);
  const keys = stamps
    .map((f) => {
      const [kx, ky] = at(f / FPS);
      return `key(${f.toFixed(2)}, vec2(${kx.toFixed(1)}, ${ky.toFixed(1)}))`;
    })
    .join(", ");
  const chimes: Beat[] = [];
  for (let i = turnEnd + 22; i < flatEnd - 10; i += 20) {
    const [cx, cy] = b.pts[i]!;
    chimes.push({ x: cx, y: cy, frame: lower.times[i]! * FPS });
  }
  return {
    length,
    keys,
    railA: rail(a.pts, 1),
    railB: rail(b.pts, -1),
    loop: { x: loop[0], y: loop[1], frame: upper.times[loopOut]! * FPS },
    first: upper.times[60]! * FPS,
    apex: beat(hop.apex),
    pad: beat(pad),
    turn: { x: turn[0], y: turn[1], frame: lower.times[Math.floor(turnEnd / 2)]! * FPS },
    chimes,
    chimeRail: [b.pts[turnEnd + 10]!, b.pts[flatEnd]!],
    cup: beat(cup),
  };
}

export const RUN = simulate();
