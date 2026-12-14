import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

/** Every line is drawn this many times, and the film shows a new drawing every few frames. */
export const BOIL_VARIANTS = 3;
const BOIL_EVERY = 4;

export const VARIANTS: readonly number[] = Array.from({ length: BOIL_VARIANTS }, (_, v) => v);

/** Which drawing the boiling lines show, cycling. */
export const BOIL: Expr<number> = e.mod(e.floor(e.frame.div(BOIL_EVERY)), BOIL_VARIANTS);
