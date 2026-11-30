import { FPS } from "../../theme.js";
import { fly, roll, type Sample } from "./physics.js";
import { arc, fwd, lay, rail, type Point } from "./track.js";

/** A moment of the run: where it happens and the shot frame it happens on. */
export interface Beat {
  readonly x: number;
  readonly y: number;
  readonly frame: number;
}

export interface Run {
  readonly length: number;
  /** The ball's centre on every frame, and on the frames it lands, as `[frame, x, y]`. */
  readonly path: readonly Sample[];
  /** Path data of the upper track, which ends in a loop and a jump. */
  readonly railA: string;
  /** Path data of the lower track, from the spring pad's landing to the cup. */
  readonly railB: string;
  /** The loop's centre, and when the ball leaves it. */
  readonly loop: Beat;
  /** The frame the ball passes the first lamp. */
  readonly first: number;
  /** The top of the jump off the upper track. */
  readonly apex: Beat;
  /** Where the ball lands on the spring pad. */
  readonly pad: Beat;
  /** The centre of the lower track's first bend, and when the ball is halfway round it. */
  readonly turn: Beat;
  /** The chimes along the lower track and when the ball brushes each. */
  readonly chimes: readonly Beat[];
  /** The ends of the bar the chimes hang from, on the lower track. */
  readonly chimeRail: readonly [Point, Point];
  /** Where the ball drops into the cup. */
  readonly cup: Beat;
}

const beat = ([t, x, y]: Sample): Beat => ({ x, y, frame: t * FPS });

/** Simulates the marble run once: where the ball is on every frame, and when it reaches each piece. */
function simulate(): Run {
  const trace: Sample[] = [];
  const a = lay([-60, 76], 34, [
    fwd(400),
    arc(160, -34),
    fwd(110),
    arc(115, -360),
    fwd(110),
    arc(170, -32),
  ]);
  const loop = a.legs[3]!;
  const upper = roll(trace, a.pts, 540);
  const hop = fly(trace, upper.vx, upper.vy, 520);
  const pad = trace[trace.length - 1]!;
  const spring = fly(trace, 600, -984, 650);
  const [, x, y] = trace[trace.length - 1]!;
  const heading = Math.atan2(spring.vy, spring.vx) * (180 / Math.PI);
  const b = lay([x, y], heading, [arc(150, 176 - heading), fwd(1000), arc(150, 84)]);
  const [turn, flat] = [b.legs[0]!, b.legs[1]!];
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
  const path = stamps.map((f): Sample => [f, ...at(f / FPS)]);
  const chimes: Beat[] = [];
  for (let i = turn.end + 22; i < flat.end - 10; i += 20) {
    const [cx, cy] = b.pts[i]!;
    chimes.push({ x: cx, y: cy, frame: lower.times[i]! * FPS });
  }
  return {
    length,
    path,
    railA: rail(a.pts, 1),
    railB: rail(b.pts, -1),
    loop: { x: loop.centre![0], y: loop.centre![1], frame: upper.times[loop.end]! * FPS },
    first: upper.times[60]! * FPS,
    apex: beat(hop.apex),
    pad: beat(pad),
    turn: {
      x: turn.centre![0],
      y: turn.centre![1],
      frame: lower.times[Math.floor(turn.end / 2)]! * FPS,
    },
    chimes,
    chimeRail: [b.pts[turn.end + 10]!, b.pts[flat.end]!],
    cup: beat(cup),
  };
}

export const RUN = simulate();
