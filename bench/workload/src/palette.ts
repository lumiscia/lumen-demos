/** The colours every section draws with. */
export const colors = {
  paper: "#f2efe8",
  ink: "#0b0b0b",
  orange: "#ee5b24",
  blue: "#3347d8",
  lime: "#d7f071",
} as const;
export type Color = (typeof colors)[keyof typeof colors];
