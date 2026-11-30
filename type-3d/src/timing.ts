import { BEAT } from "./theme.js";

/** The frame a beat lands on; halves and quarters land between. */
export const beat = (n: number): number => Math.round(n * BEAT);

/** The beats the camera passes from one room into the next: the petal, the frame, the letter. */
export const CROSSINGS = [beat(4), beat(8), beat(12)] as const;

/** The beats on which the camera is slowest in each room, at the room's second pose. */
export const SETTLES = [beat(0.75), beat(6), beat(10)] as const;
