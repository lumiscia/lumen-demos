import type { Film } from "../shared/film.js";
import { build } from "./film.js";
import { timing } from "./timing.js";

/** Round we go: one full stop splashes into a line, rides a wave and goes round. */
export const kinetic: Film = { name: "round-we-go", frames: timing.frames, build };
