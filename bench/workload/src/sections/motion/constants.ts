/** Four three-second shots form one seamless twelve-second cycle. */
export const cycle = { shots: 4, shotSeconds: 3, seconds: 12 } as const;
export { colors } from "../../palette.js";
export type { Color } from "../../palette.js";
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
