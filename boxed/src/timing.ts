// Reel order and caption text. Each shot lasts shotBeats.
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
export const beatsPerSecond = 144 / 60;
export const framesPerBeat = fps / beatsPerSecond;
export const boxStart = 4;
export const setupStart = boxStart + 16;
export const editorStart = setupStart + 4;
export const runClick = editorStart + 3.3;
export const arcadeStart = editorStart + 4;
export const reelStart = arcadeStart + 4;
export const shotBeats = 4;
export const reelEnd = reelStart + shots.length * shotBeats;
export const comparisonBeats = 8;
// The comparison repeats part of the score before the three closing shots.
export const outroStart = reelEnd + comparisonBeats;
export const outroBeats = 12;
export const scoreBeats = reelEnd + outroBeats;
export const durationFrames = (outroStart + outroBeats) * framesPerBeat;

export const startBeat = (shot: Shot) => reelStart + shots.indexOf(shot) * shotBeats;
