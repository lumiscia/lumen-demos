import { music, type Hit } from "./music.js";
import {
  arcadeStart,
  beatsPerSecond,
  reelEnd,
  scoreBeats,
  shots,
  startBeat,
} from "../src/timing.js";

const rate = 48000;
const beat = rate / beatsPerSecond;
const samples = Math.round(beat * scoreBeats);
const tau = Math.PI * 2;
const sine = (phase: number) => Math.sin(tau * phase);

export function score(): Buffer {
  const left = new Float32Array(samples);
  const right = new Float32Array(samples);
  let seed = 2003;
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) | 0) / 2147483648;
  const hit: Hit = (b, beats, pan, tone) => {
    const start = Math.round(beat * b);
    const n = Math.round(beats * beat);
    for (let j = 0; j < n && j + start < samples; j++) {
      const v = tone(j / rate, j / n) * Math.min(1, j / 25, (n - j) / 120);
      const i = j + start;
      left[i] = left[i]! + v * (1 - pan);
      right[i] = right[i]! + v * (1 + pan);
    }
  };
  function swish(b: number, len: number, gain: number) {
    let lo = 0,
      hi = 0;
    hit(b, len, 0.1, (t, u) => {
      const n = noise();
      lo += 0.041 * (n - lo);
      hi += (0.07 + 0.4 * u) * (n - hi);
      return gain * (hi - lo) * Math.sin(Math.PI * u) ** 3;
    });
  }
  music(hit);
  for (const b of [3.54, 7.59, 11.45, 15.57, 18.28, 23.56, arcadeStart - 0.4]) swish(b, 0.84, 0.31);
  for (const shot of shots) {
    if (shot === "2D INSTANCING" || shot === "TYPE EFFECTS") continue;
    const shortLead = ["AUDIO SYNC", "RICH TEXT", "VECTOR ART", "COMPOSITING"].includes(shot);
    swish(startBeat(shot) - (shortLead ? 0.4 : 0.43), 0.84, 0.31);
  }
  for (const b of [reelEnd - 0.43, reelEnd + 3.6, reelEnd + 7.6]) swish(b, 0.84, 0.31);
  hit(
    18.6,
    5.1,
    -0.12,
    (t, u) => 0.081 * sine(154 * t + 112 * t * t + 0.1 * sine(24 * t)) * Math.sin(Math.PI * u) ** 2,
  );
  hit(reelEnd + 8.4, 0.23, 0, (t) => 0.15 * sine(1370 * t));

  // The tuning hiss drops away at lock. A short scratch lands with the tonearm.
  hit(
    startBeat("EXPRESSIONS"),
    2.93,
    0.04,
    (t, u) => (0.12 * noise() + 0.021 * sine(490 * t + 360 * t * t)) * Math.sin(Math.PI * u) ** 0.6,
  );
  hit(
    startBeat("CURVED TEXT") + 1,
    0.64,
    -0.22,
    (t, u) => 0.075 * Math.sin(Math.PI * u) * sine(700 * t - 1120 * t * t + noise() * 0.16),
  );
  for (let i = 0; i < 4; i++) {
    hit(
      startBeat("SPRINGS") + 0.27 + i,
      0.58,
      0.1,
      (t, u) => 0.16 * sine(169 * t + 0.73 * sine(5 * t)) * Math.exp(-5 * u),
    );
  }
  hit(
    startBeat("MOTION PATHS"),
    3.96,
    0.08,
    (t, u) => 0.05 * Math.sin(Math.PI * u) * sine(430 * t + 38 * Math.sin(6 * t)),
  );
  hit(
    startBeat("3D SCENES") - 0.8,
    4.8,
    0.08,
    (t, u) => 0.055 * sine(t * 86 + 2 * sine(8 * t)) * sine(19 * t) * Math.sin(Math.PI * u),
  );
  const wav = Buffer.alloc(44 + samples * 4);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples * 4, 40);
  for (let i = 0; i < samples; i++) {
    const peak = 21600 * Math.min(1, (samples - i) / 5300);
    wav.writeInt16LE(Math.round(peak * Math.tanh(left[i]! * 1.47)), 44 + 4 * i);
    wav.writeInt16LE(Math.round(peak * Math.tanh(right[i]! * 1.47)), 46 + 4 * i);
  }
  return wav;
}
