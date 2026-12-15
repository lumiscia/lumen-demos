import { readFileSync } from "node:fs";
import {
  arcadeStart,
  scoreBeats,
  beatsPerSecond,
  reelEnd,
  reelStart,
  startBeat,
} from "../src/timing.js";

// Original 22.05 kHz, mono unsigned 8-bit PCM with a plain 44-byte header. Both pitched instruments play A4.
const sampleRate = 22050;
function load(name: string) {
  const pcm = readFileSync(new URL(`./samples/${name}.wav`, import.meta.url)).subarray(44);
  return Float32Array.from(pcm, (value) => (value - 128) / 128);
}
const kit = {
  kick: load("Bass Drum__008"),
  snare: load("Snare__002"),
  hat: load("Hi-hat__001"),
  open: load("Hi-hat__003"),
  pluck: load("Instrument__002"),
  key: load("Instrument__007"),
  box: load("Punch1__003"),
  jump: load("Jump__001"),
  coin: load("Pickup__010"),
  select: load("Menu__003"),
  boot: load("Powerup__008"),
  disc: load("Teleport2__003"),
  dust: load("Space__002"),
  shine: load("Starpower__010"),
};
export type Hit = (
  b: number,
  beats: number,
  pan: number,
  tone: (seconds: number, progress: number) => number,
) => void;
const pitch = (midi: number) => 2 ** ((midi - 69) / 12);
const bars = [
  [57, 60, 64, 71],
  [57, 60, 64, 71],
  [53, 57, 60, 64],
  [55, 59, 62, 69],
  [57, 60, 64, 71],
  [53, 57, 60, 64],
  [52, 56, 59, 62],
  [57, 60, 64, 71],
  [53, 57, 60, 64],
  [48, 52, 55, 62],
  [55, 59, 62, 65],
  [50, 53, 57, 60],
  [57, 60, 64, 71],
  [53, 57, 60, 64],
  [55, 59, 62, 69],
  [57, 60, 64, 71],
  [52, 56, 59, 62],
  [53, 57, 60, 64],
  [48, 52, 55, 62],
  [50, 53, 57, 60],
  [55, 59, 62, 69],
  [50, 53, 57, 60],
  [52, 56, 59, 64],
  [57, 60, 64, 71],
];

export function music(hit: Hit) {
  function play(
    name: keyof typeof kit,
    b: number,
    gain: number,
    speed = 1,
    pan = 0,
    gate?: number,
  ) {
    const data = kit[name];
    const sample = (t: number) => {
      const x = t * sampleRate * speed;
      const i = Math.floor(x);
      const a = data[i] ?? 0;
      return a + ((data[i + 1] ?? 0) - a) * (x - i);
    };
    if (gate === undefined) {
      hit(b, (data.length * beatsPerSecond) / (sampleRate * speed), pan, (t) => gain * sample(t));
    } else {
      // A gated note gets a short attack and fades out by the end of the gate.
      hit(b, gate, pan, (t, u) => gain * sample(t) * (Math.min(1, t * 240) * (1 - u ** 3)));
    }
  }
  function bass(b: number, note: number, len: number) {
    const f = 440 * pitch(note);
    hit(b, len, 0, (t, u) => {
      const x = (t * f + 0.027 * (1 - Math.exp(-t * 96))) % 1;
      const tri = 1 - Math.abs(4 * x - 2);
      return (
        ((0.34 * Math.round(tri * 8)) / 8 + 0.08 * (x < 0.5 ? 1 : -1)) *
        Math.min(1, t * 195) *
        (1 - u ** 5)
      );
    });
  }
  function lead(b: number, note: number, len: number) {
    const f = 440 * pitch(note);
    hit(b, len, 0.06, (t, u) => {
      const phase = t * f + 0.052 * Math.sin(t * 36) * u;
      return (
        ((phase % 1 < 0.25 ? 0.75 : -0.25) * 0.21 + 0.073 * Math.sin(Math.PI * phase)) *
        Math.min(1, t * 190) *
        (1 - u ** 4)
      );
    });
    play("key", b + 0.375, 0.23, pitch(note), -0.43, len * 0.9);
  }
  for (const [bar, notes] of bars.entries()) {
    const b = bar * 4;
    const root = notes[0]! - 24;
    const breakdown = bar === 11 || bar === 18;
    const quiet = bar === 0 || bar === 6 || breakdown;
    const octave = bar === 0 ? 0 : 12;
    for (let i = 0; i < 16; i++) {
      const step = b + i * 0.25 + (i % 2 ? 0.018 : 0);
      if (step > scoreBeats - 0.9) break;
      const note = notes[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]!]!;
      play("pluck", step, quiet ? 0.47 : 0.32, pitch(note + octave), i % 2 ? 0.38 : -0.34, 0.211);
      if (!quiet)
        play(
          i % 4 === 2 ? "open" : "hat",
          step,
          i % 4 === 2 ? 0.33 : i % 2 ? 0.11 : 0.22,
          i % 2 ? 1.22 : 1,
          i % 2 ? 0.28 : -0.24,
        );
    }
    if (breakdown) {
      // Thin out the backing for the vinyl spiral and the highlighted words, then bring the drums back in.
      for (const off of [0, 1.5, 2.5]) bass(b + off, root, 0.43);
      for (let i = 0; i < 6; i++) play("snare", b + 3 + i / 6, 0.13 + 0.055 * i, 1 + i * 0.13);
    }
    if (quiet) continue;
    const driving = b >= 52 && b < reelEnd;
    for (const offset of driving ? [0, 1, 2, 3] : [0, 0.75, 2, 2.52])
      play("kick", b + offset, 1.03, 0.9);
    for (const offset of [1, 3]) play("snare", b + offset, 0.73, 1.2);
    if (bar % 2 === 0) play("snare", b + 3.75, 0.35, 1.45);
    bass(b, root, 0.64);
    bass(b + 0.76, root + 12, 0.34);
    bass(b + 1.5, root + 7, 0.4);
    bass(b + 2, root, 0.63);
    bass(b + 2.75, root + 12, 0.46);
    if (bar !== bars.length - 1) bass(b + 3.51, root + 7, 0.39);
    for (const off of [0.48, 1.49, 2.51, 3.43]) {
      if (b + off > scoreBeats - 1) break;
      for (const n of notes) play("key", b + off, 0.26, pitch(n), -0.18, 0.38);
    }
  }
  // Call and response across the box, the installation and the arcade.
  for (const [b, notes] of [
    [4, [76, 0, 72, 74, 76, 0, 79, 81]],
    [8, [81, 0, 79, 76, 72, 0, 69, 72]],
    [12, [74, 0, 71, 74, 79, 0, 83, 0]],
    [16, [81, 0, 76, 79, 81, 84, 83, 79]],
    [20, [76, 0, 72, 69, 72, 0, 0, 0]],
    [28, [69, 72, 76, 79, 81, 0, 79, 76]],
    [32, [77, 81, 84, 81, 79, 76, 72, 0]],
    [36, [76, 0, 79, 84, 0, 79, 76, 72]],
    [40, [74, 0, 71, 74, 79, 77, 74, 71]],
    [44, [69, 0, 0, 74, 0, 72, 0, 0]],
    [48, [76, 79, 81, 0, 84, 83, 79, 81]],
    [52, [81, 77, 76, 72, 77, 76, 72, 69]],
    [56, [71, 74, 79, 81, 83, 0, 79, 74]],
    [60, [84, 0, 79, 81, 0, 76, 72, 0]],
    [64, [68, 71, 0, 76, 80, 0, 83, 80]],
    [68, [81, 0, 77, 0, 84, 0, 0, 79]],
    [72, [76, 0, 0, 72, 0, 0, 67, 0]],
    [76, [69, 72, 74, 77, 81, 0, 77, 74]],
    [80, [71, 74, 79, 83, 86, 83, 79, 77]],
    [84, [74, 0, 69, 72, 74, 0, 77, 81]],
    [88, [80, 0, 76, 0, 71, 74, 76, 80]],
    [92, [81, 0, 76, 72, 69, 0, 81, 0]],
  ] as const) {
    for (const [i, n] of notes.entries())
      if (n) lead(b + i * 0.5, n, notes[i + 1] === 0 ? 0.84 : 0.385);
  }
  play("dust", 0, 0.25, 0.84, -0.27);
  play("box", 4, 0.68, 0.84);
  for (const b of [5.05, 12, 16, 22, 56, 88, 90]) play("shine", b, 0.31, 0.85, 0.23);
  play("disc", 19, 0.52, 1.19, -0.16);
  play("boot", 24, 0.37);
  for (let i = 0; i < 7; i++) play("select", 25 + 0.38 * i, 0.34, 0.76 + 0.061 * i);
  for (let i = 0; i < 2; i++) {
    play("jump", arcadeStart + 2 * i, 0.47, 0.91, -0.21);
    play("coin", arcadeStart + 1 + 2 * i, 0.57, 2 ** ([0, 3, 7, 12][i]! / 12), 0.18);
  }
  play("box", reelStart, 0.41, 1.36);
  for (const i of [0, 0.4, 0.8, 1.35, 1.8, 2.15])
    play("select", startBeat("EXPRESSIONS") + i, 0.22, 0.7 + i * 0.18);
  play("coin", startBeat("EXPRESSIONS") + 3, 0.46, 1.18);
  play("disc", startBeat("2D INSTANCING"), 0.37, 0.91, 0.2);
  for (let i = 0; i < 4; i++) play("jump", startBeat("SPRINGS") + i, 0.32, 0.98 + i * 0.1);
  play("boot", startBeat("MOTION PATHS"), 0.25, 1.32, -0.23);
  play("coin", startBeat("3D SCENES"), 0.4, 1.23);
  for (let i = 0; i < 3; i++) play("box", startBeat("TYPE EFFECTS") + i, 0.68, 1.36 - i * 0.23);
  for (let i = 0; i < 3; i++) play("select", startBeat("RICH TEXT") + i, 0.48, 1 + i * 0.24);
  play("disc", startBeat("VECTOR ART"), 0.31, 0.67);
  play("select", startBeat("COMPOSITING"), 0.45, 1.6);
  play("box", reelEnd, 0.45, 0.93);
  play("box", reelEnd + 5, 0.53, 1.16);
  play("coin", reelEnd + 8.4, 0.86, 1.12);
  play("shine", reelEnd + 11, 0.48);
}
