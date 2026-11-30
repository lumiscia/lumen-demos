export const FPS = 30;
/** The loop's length: by its last frame everything is back where frame 0 has it. */
export const FRAMES = 240;

/** When the first coin leaves the hand, flicked. */
export const FIRST_RELEASE = 18;
/** When the hand tosses each of the four quicker coins after the first. */
export const TOSSES = [40, 47, 53, 59] as const;

/** Years 1 to the plan's last tick by between these frames while the tree grows. */
export const YEAR_FIRST = 80;
export const YEAR_LAST = 158;
/** The frame at fraction `t` of the way from the first year to the last. */
export const grownAt = (t: number): number => YEAR_FIRST + t * (YEAR_LAST - YEAR_FIRST);

/** When the total rises in. */
export const TOTAL_AT = 164;
/** Everything winds back to the first frame from here. */
export const RESET_AT = 212;
/** When the first coin is back in the hand for the loop. */
export const COIN_BACK = 228;
