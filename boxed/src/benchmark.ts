// Median wall times for the 1,000-frame cut before this card was updated.
const lumen = 6.627697633;
const remotion = 37.069647268;

export const speedup = `${(remotion / lumen).toFixed(1)}×`;
export const conditions = "41.67s FILM  •  MEDIAN OF 3  •  NVIDIA L40";
export const times = [
  { name: "Lumen", time: `${lumen.toFixed(2)}s`, x: 430, nameX: -183, timeX: 170 },
  { name: "Remotion", time: `${remotion.toFixed(2)}s`, x: 1399, nameX: -219, timeX: 251 },
] as const;
