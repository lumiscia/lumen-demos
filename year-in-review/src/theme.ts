import { defineAssets, expressions as e } from "@lumiscia/lumen-shared";

export const W = 1080;
export const H = 1920;
export const FPS = 60;

/** One beat at 150 BPM, in frames. Every event in the piece is placed on this grid. */
export const BEAT = 24;
export const FRAMES = 12.5 * BEAT;

/** The frame a beat lands on. */
export const at = (beat: number): number => Math.round(beat * BEAT);

/** The frame the camera's dive cuts from the tally to the list, at the height of its speed. */
export const CUT = at(7);
/** The big number runs up through these frames. */
export const COUNT = { from: at(3), frames: 54 } as const;

/** The house ease: a slow start and a long, soft landing. */
export const SMOOTH = e.cubic_bezier([0.6, 0], [0.15, 1]);
/** For things that grow in from nothing. */
export const BLOOM = e.cubic_bezier([0.3, 0], [0.12, 1]);
/** The camera click: it starts quickly and eases out long into its settle. */
export const CLICK = e.cubic_bezier([0.1, 0.75], [0.12, 1]);
/** A move that gathers speed into a cut and leaves at twice its average speed. */
export const GATHER = e.cubic_bezier([0.5, 0], [0.75, 0.5]);

export type Hex = `#${string}`;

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

export const MINT: Palette = {
  ground: "#A9EBD0",
  deep: "#78D9B5",
  ink: "#3A0B3D",
  accent: "#C2187A",
  second: "#F6FFDF",
};

export const CHERRY: Palette = {
  ground: "#D7263D",
  deep: "#AE182E",
  ink: "#FFE9D6",
  accent: "#F9DC5C",
  second: "#2E294E",
};

/** The palettes in the order the piece moves through them. */
export const PALETTES: readonly Palette[] = [ULTRAMARINE, MINT, CHERRY];

/** The font families the faces set type in. */
export const FONTS = defineAssets({
  Anton: "font",
  "Bricolage Grotesque": "font",
  Fraunces: "font",
});

export interface Face {
  readonly family: (typeof FONTS)[keyof typeof FONTS];
  readonly weight: number;
  readonly style: "normal" | "italic";
  /** How tall the capitals stand above the baseline, in font sizes. */
  readonly cap: number;
  readonly features?: Readonly<Record<string, number>>;
}

export const DISPLAY: Face = { family: FONTS.Anton, weight: 400, style: "normal", cap: 0.86 };

export const HEAVY: Face = {
  family: FONTS["Bricolage Grotesque"],
  weight: 800,
  style: "normal",
  cap: 0.66,
  features: { tnum: 1 },
};

export const BOLD: Face = { ...HEAVY, weight: 620 };

export const ITALIC: Face = { family: FONTS.Fraunces, weight: 500, style: "italic", cap: 0.7 };
