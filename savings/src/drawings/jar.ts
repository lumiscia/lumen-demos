import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { group, ink, type Drawing } from "../lib/draw.js";
import { Sketch } from "../lib/sketch.js";
import { track } from "../lib/tracks.js";
import { FINE } from "../theme.js";
import { FIRST_LANDING } from "./coins.js";

/** The jar's body from one side of the neck round to the other, `inset` pixels inside the line. */
const body = (inset: number) =>
  new Sketch()
    .move([-68 + inset, -228])
    .line([-68 + inset, -214])
    .quad([-68 + inset, -198], [-84 + inset, -190])
    .line([-84 + inset, -30])
    .quad([-84 + inset, -2 - inset], [-56, -2 - inset])
    .line([56, -2 - inset])
    .quad([84 - inset, -2 - inset], [84 - inset, -30])
    .line([84 - inset, -190])
    .quad([68 - inset, -198], [68 - inset, -214])
    .line([68 - inset, -228]);

/** The inside of the glass, which the pile fills. */
export const INSIDE = body(3).close().plain();

const OUTLINE = body(0);
const RIM = new Sketch()
  .move([-74, -250])
  .line([74, -250])
  .quad([81, -250], [81, -243])
  .line([81, -235])
  .quad([81, -228], [74, -228])
  .line([-74, -228])
  .quad([-81, -228], [-81, -235])
  .line([-81, -243])
  .quad([-81, -250], [-74, -250]);
const GLINT = new Sketch().move([60, -178]).line([60, -136]);

/** The glass: body, rim and a glint. */
export const glass = (): Drawing =>
  group(ink(OUTLINE.boiled(41)), ink(RIM.boiled(43)), ink(GLINT.boiled(47), { width: FINE }));

/** The jar rocking on its base when the first coin hits the bottom. */
const wobble = track(
  [
    e.key(FIRST_LANDING, 0),
    e.key(FIRST_LANDING + 4, -1.6),
    e.key(FIRST_LANDING + 9, 1),
    e.key(FIRST_LANDING + 14, -0.4),
    e.key(FIRST_LANDING + 19, 0),
  ],
  "smooth",
);

/** Drawings that rock with the jar, turning about its base at the scene's origin. */
export const rocking = (...drawings: Drawing[]): Drawing =>
  n.merge_2d({ rotation: wobble, drawings });
