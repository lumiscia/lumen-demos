import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;

/** A pale sky ground, blue-black ink and one hot pink for the parcel and the progress line. */
export const SKY: HexColor = "#D5E5F3";
export const INK: HexColor = "#1B2140";
export const ACCENT: HexColor = "#FF3F86";
/** Ink thinned toward the sky, for what sits further back. */
export const INK_MID: HexColor = "#4A5578";
export const INK_SOFT: HexColor = "#7C8AA8";
export const INK_FAINT: HexColor = "#A9BBD3";

export const fonts = defineAssets({ Fraunces: "font", Inter: "font" });
export const SERIF = fonts.Fraunces;
export const SANS = fonts.Inter;

export const MARGIN = 96;
/** The message on the left; the arrival window and the steps share a column on the right. */
export const COLUMN = 1080;
export const SIDE_X = 1260;
export const SIDE_W = W - MARGIN - SIDE_X;

export const LINE = 7;
export const LINE_FINE = 6;

/** Where the wheels meet the road, the back kerb the street stands on, and the front kerb. */
export const ROAD_Y = 916;
export const KERB_Y = 850;
export const FRONT_Y = 998;
