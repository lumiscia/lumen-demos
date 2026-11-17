export const W = 1080;
export const H = 1920;
export const FPS = 60;
/** One beat at 150 BPM, in frames. Every event in the piece is placed on this grid. */
export const BEAT = 24;
export const BEATS = 12.5;
export const FRAMES = BEATS * BEAT;

export type Hex = `#${string}`;

export const CLEAR: Hex = "#00000000";

export const SANS = "Inter";
export const DISPLAY = "Anton";

/** Pixels per point of the drawn phone UI. */
export const PT = 4.1;

/** The chat UI's own colours, which keep their real values over every palette. */
export const UI = {
  screen: "#FFFFFF",
  bar: "#F6F6F7",
  rule: "#E3E3E6",
  incoming: "#E9E9EB",
  outgoing: "#0A84FF",
  text: "#000000",
  onBlue: "#FFFFFF",
  meta: "#8A8A8F",
  dots: "#9A9AA0",
  field: "#D5D5DA",
  hint: "#A6A6AB",
  avatarTop: "#A9AFBB",
  avatarBottom: "#858B98",
} as const satisfies Record<string, Hex>;

export interface Palette {
  readonly ground: Hex;
  readonly deep: Hex;
  readonly ink: Hex;
  readonly accent: Hex;
  readonly second: Hex;
}

export const ULTRAMARINE: Palette = {
  ground: "#2434C6",
  deep: "#161F8E",
  ink: "#F3EDDC",
  accent: "#FF6FB1",
  second: "#F2E85C",
};

export const EMERALD: Palette = {
  ground: "#0F6B4F",
  deep: "#094636",
  ink: "#FFD3E4",
  accent: "#F7E55B",
  second: "#FF86B6",
};

export const CHERRY: Palette = {
  ground: "#D7263D",
  deep: "#AE182E",
  ink: "#FFE9D6",
  accent: "#F9DC5C",
  second: "#2E294E",
};
