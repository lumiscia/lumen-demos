export const video = { width: 1920, height: 1080, fps: 30, seconds: 60, frames: 1800 } as const;
/** Four three-second shots form one seamless twelve-second cycle, played five times. */
export const cycle = { shots: 4, shotSeconds: 3, seconds: 12 } as const;
export const colors = {
  paper: "#f2efe8",
  ink: "#0b0b0b",
  orange: "#ee5b24",
  blue: "#3347d8",
  lime: "#d7f071",
} as const;
export type Color = (typeof colors)[keyof typeof colors];
/** The colour field occupies the right of the frame; type and the tally row use the paper. */
export const layout = {
  fieldX: 1100,
  fieldWidth: 820,
  stripHeight: 180,
  slotX: 1275,
  slotTop: 200,
  slotHeight: 620,
  railY: 950,
  rowX: 110,
  chipPitch: 56,
  groupPitch: 224,
  chip: 40,
} as const;
export const fontAssets = [
  { family: "Geist", file: "Geist.ttf", weight: "100 900" },
  { family: "Geist Mono", file: "GeistMono.ttf", weight: "100 900" },
  { family: "Instrument Serif", file: "InstrumentSerif-Regular.ttf", weight: "400" },
] as const;
