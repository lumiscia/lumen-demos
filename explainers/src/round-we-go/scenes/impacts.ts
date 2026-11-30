import type { Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { gathering, ripple } from "../components/ripple.js";
import { beats, duration, landings, stage } from "../timing.js";

/** Rings where the full stop lands, grouped by the field they are drawn over. */
export function impacts(): Record<"paper" | "blue" | "orange" | "close", Drawing[]> {
  return {
    paper: [
      ...ripple([stage.center[0], stage.line], beats.splash, palette.ink, 340),
      ...ripple(landings.wave, beats.waveStop, palette.ink),
    ],
    blue: ripple(landings.feeling, beats.feelingStop, palette.paper),
    orange: ripple(landings.go, beats.goStop, palette.ink),
    close: [
      ...ripple(stage.center, beats.open + 8, palette.ink, 420),
      ...gathering(stage.center, duration, palette.ink),
    ],
  };
}
