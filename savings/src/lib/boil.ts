import { ease, floor, frame, key, keyframes, mod, type Arg, type Expr } from "@lumiscia/lumen-sdk";

/** How many frames each redrawn version of a drawing stays up. */
const HOLD = 4;
/** Which of the three versions is up; 240 frames hold a whole number of cycles. */
const version = mod(floor(frame.div(HOLD)), 3);

/** How far a redrawn point strays from where it was drawn, in pixels. */
export const BOIL = 2.2;

/** Path data that steps through three redrawn versions of a drawing, so its lines boil. */
export const boil = (draw: (variant: number) => Arg<string>): Expr<string> =>
  keyframes(version, ease.hold, key(0, draw(0)), key(1, draw(1)), key(2, draw(2)));
