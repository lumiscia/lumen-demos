export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

export type Hex = `#${string}`;

/** A pale sky ground, blue-black ink and one hot pink for the parcel and the progress line. */
export const SKY: Hex = "#D5E5F3";
export const INK: Hex = "#1B2140";
export const ACCENT: Hex = "#FF3F86";
/** Ink thinned toward the sky, for what sits further back. */
export const INK_SOFT: Hex = "#7C8AA8";
export const INK_MID: Hex = "#4A5578";
export const INK_FAINT: Hex = "#A9BBD3";

export const SERIF = "Fraunces";
export const SANS = "Inter";
export const FAMILIES: readonly string[] = [SERIF, SANS];

export const MARGIN = 96;
/** The message on the left; the arrival window and the steps share a column on the right. */
export const COLUMN = 1080;
export const SIDE_X = 1260;
export const SIDE_W = W - MARGIN - SIDE_X;

/** Line weights. */
export const LINE = 7;
export const LINE_FINE = 6;

/** Where the wheels meet the road, the back kerb the street stands on, and the front kerb. */
export const ROAD_Y = 916;
export const KERB_Y = 850;
export const FRONT_Y = 998;

/** Frames between boil drawings, and how many drawings each line cycles through. */
export const BOIL_EVERY = 4;
export const BOIL_VARIANTS = 3;

/** The street scrolls this far in total, easing in after the courier arrives and out as it leaves. */
export const SCROLL = 2160;
export const SCROLL_AT = 8;
export const SCROLL_LEN = 196;

/** Story beats. */
export const ENTER_AT = 0;
export const MESSAGE_AT = 8;
export const PROGRESS_AT = 34;
export const ETA_AT = 112;
export const LEAVE_AT = 186;
export const OUT_AT = 192;
