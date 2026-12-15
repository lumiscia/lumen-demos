import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import {
  aberrationAt,
  channels,
  cutKick,
  finishMap,
  lensRange,
  screenY,
} from "../src/lib/optics.js";
import { durationInFrames, firstBeat, framesPerBeat, height, width } from "../src/timing.js";

// Lumen's `lens_distortion` with `k2` of 0: a pixel at `p` from the optical centre reads the
// source at `p * s * (1 + k1 (s r)²)`, where `r` is in half-diagonals and `s` is the fill scale.
// SVG's feDisplacementMap does the reading, from a map that encodes each pixel's offset.
const halfDiagonal = Math.hypot(width, height) / 2;

/** The largest zoom at which the lens reads nothing past the frame, as `fit: "fill"` picks. */
function fillScale(k1: number, center: readonly [number, number], aberration = 0) {
  const corners = [
    [0, 0],
    [width, 0],
    [0, height],
    [width, height],
  ].map(([x, y]) => Math.hypot(x! - center[0], y! - center[1]) / halfDiagonal);
  const reach = (s: number) =>
    Math.max(...corners.map((r) => s * r * (1 + k1 * s * s * r * r) * (1 + Math.abs(aberration))));
  const far = Math.max(...corners);
  let inside = 0;
  let outside = 1;
  for (let i = 0; i < 40; i++) {
    const s = (inside + outside) / 2;
    if (reach(s) <= far) inside = s;
    else outside = s;
  }
  return inside;
}

const center = [width / 2, height / 2] as const;

function writeMap(path: string, range: number, k1: number, s: number, cy: number, scale = 1) {
  const rgb = Buffer.alloc(width * height * 3);
  const encode = (value: number) => Math.round(Math.min(Math.max(0.5 + value / range, 0), 1) * 255);
  for (let y = 0; y < height; y++) {
    const oy = y + 0.5 - cy;
    for (let x = 0; x < width; x++) {
      const ox = x + 0.5 - center[0];
      const r2 = ((ox * ox + oy * oy) / (halfDiagonal * halfDiagonal)) * s * s;
      const factor = s * (1 + k1 * r2) * scale - 1;
      const i = (y * width + x) * 3;
      rgb[i] = encode(ox * factor);
      rgb[i + 1] = encode(oy * factor);
    }
  }
  const result = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pixel_format",
      "rgb24",
      "-video_size",
      `${width}x${height}`,
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      "-pred",
      "sub",
      path,
    ],
    { input: rgb },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString());
}

// All browser tabs share the same displacement fields, including repeated cuts.
export function stageMaps(dir: string) {
  mkdirSync(`${dir}maps`, { recursive: true });
  writeMap(`${dir}maps/monitor.png`, lensRange.monitor, 0.2, 1, screenY);
  writeMap(`${dir}maps/reel.png`, lensRange.reel, 0.045, fillScale(0.045, center), center[1]);
  const seen = new Set<string>();
  for (let frame = 0; frame < durationInFrames; frame++) {
    const aberration = aberrationAt(cutKick(firstBeat + frame / framesPerBeat));
    const key = aberration.toFixed(6);
    if (seen.has(key)) continue;
    seen.add(key);
    const k1 = 0.034;
    const s = fillScale(k1, center, aberration);
    for (const channel of channels) {
      writeMap(
        dir + finishMap(aberration, channel),
        lensRange.finish,
        k1,
        s,
        center[1],
        1 + (channel - 1) * aberration,
      );
    }
  }
}
