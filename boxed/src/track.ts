import { closeSync, openSync, readSync } from "node:fs";
import { expressions as e, type Num } from "@lumiscia/lumen-shared";
import {
  arcadeStart,
  beatsPerSecond,
  boxStart,
  comparisonBeats,
  editorStart,
  fps,
  framesPerBeat,
  outroBeats,
  outroStart,
  reelEnd,
  runClick,
  shotBeats,
  startBeat,
} from "./timing.js";
import { media } from "./media.js";

const track = "media/soundtrack.wav";

export function soundtrack() {
  const editorBeats = arcadeStart - editorStart;
  const clip = (start: number, from: number, length: number) => ({
    source: media[track],
    start_seconds: start / beatsPerSecond,
    range_start_seconds: from / beatsPerSecond,
    duration_seconds: length / beatsPerSecond,
    fade_in_seconds: 0.004,
    fade_out_seconds: 0.004,
  });
  // Use the score's pickup for the editor and reprise the flight theme for the race.
  return [
    clip(0, editorBeats, editorStart),
    clip(editorStart, boxStart, editorBeats),
    clip(arcadeStart, arcadeStart, reelEnd - arcadeStart),
    clip(reelEnd, startBeat("TEXT MASKS"), comparisonBeats),
    clip(outroStart, reelEnd, outroBeats),
    {
      source: media["soundtrack/samples/Menu__003.wav"],
      start_seconds: runClick / beatsPerSecond,
      duration_seconds: 0.075,
      gain: 0.42,
      fade_out_seconds: 0.005,
    },
  ];
}

// Read just the radio shot from the score exporter's 16-bit stereo WAV.
function readShot(start: number) {
  const fd = openSync(new URL(`../${track}`, import.meta.url), "r");
  try {
    const header = Buffer.alloc(44);
    readSync(fd, header);
    if (
      header.toString("ascii", 8, 16) !== "WAVEfmt " ||
      header.readUInt16LE(20) !== 1 ||
      header.readUInt16LE(22) !== 2 ||
      header.readUInt32LE(24) !== 48000 ||
      header.readUInt16LE(34) !== 16 ||
      header.toString("ascii", 36, 40) !== "data"
    ) {
      throw new Error(`${track} must use the score exporter's 48 kHz stereo PCM16 WAV format`);
    }
    const samples = 48000 / fps;
    const bytesPerBeat = samples * framesPerBeat * 4;
    const pcm = Buffer.alloc(shotBeats * bytesPerBeat);
    const position = header.length + start * bytesPerBeat;
    if (readSync(fd, pcm, { position }) !== pcm.length) {
      throw new Error(`${track} ends before the radio shot finishes`);
    }
    return { pcm, samples };
  } finally {
    closeSync(fd);
  }
}

export function bands(start: number, shotFrame: Num) {
  const { pcm, samples } = readShot(start);
  let bass = 0,
    mid = 0;
  const levels = Array.from({ length: shotBeats * framesPerBeat }, (_, f) => {
    let low = 0,
      center = 0,
      high = 0;
    for (let j = 0; j < samples; j++) {
      const pos = (f * samples + j) * 4;
      const x = (pcm.readInt16LE(pos) + pcm.readInt16LE(pos + 2)) / 65536;
      bass += 0.021 * (x - bass);
      mid += 0.21 * (x - mid);
      low += bass * bass;
      center += (mid - bass) ** 2;
      high += (x - mid) ** 2;
    }
    return [low, center, high].map((x) => Math.sqrt(x / samples));
  });
  function signal(channel: number, gain: number) {
    return e.keyframes(
      shotFrame,
      "hold",
      levels.map((level, i) => e.key(i, level[channel]! * gain)),
    );
  }
  return [signal(0, 4), signal(1, 5), signal(2, 13)] as const;
}
