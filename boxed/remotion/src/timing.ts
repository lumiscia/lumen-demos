// Film timing in beats, as in the Lumen package's timing.ts. One beat at 144 BPM lasts ten frames.
export const shots = [
  "GLYPH ANIMATION",
  "EXPRESSIONS",
  "CURVED TEXT",
  "2D INSTANCING",
  "SPRINGS",
  "MOTION PATHS",
  "TEXT MASKS",
  "3D SCENES",
  "AUDIO SYNC",
  "TYPE EFFECTS",
  "RICH TEXT",
  "VECTOR ART",
  "COMPOSITING",
] as const;
export type Shot = (typeof shots)[number];

export const fps = 24;
export const framesPerBeat = 10;
export const width = 1920;
export const height = 1440;
export const boxStart = 4;
export const setupStart = boxStart + 16;
export const editorStart = setupStart + 4;
export const runClick = editorStart + 3.3;
export const arcadeStart = editorStart + 4;
export const reelStart = arcadeStart + 4;
export const shotBeats = 4;
export const reelEnd = reelStart + shots.length * shotBeats;
export const comparisonBeats = 8;
export const outroStart = reelEnd + comparisonBeats;
export const outroBeats = 12;
export const endBeat = outroStart + outroBeats;

// The export starts mid-spin at beat 4, so output frame 0 is film beat 4.
export const firstBeat = boxStart;
export const durationInFrames = (endBeat - firstBeat) * framesPerBeat;
export const frameAt = (beat: number) => Math.round((beat - firstBeat) * framesPerBeat);

export const startBeat = (shot: Shot) => reelStart + shots.indexOf(shot) * shotBeats;
