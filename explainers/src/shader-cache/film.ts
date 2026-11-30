import { defineComposition } from "@lumiscia/lumen-sdk";
import { backdrop, compose } from "../lib/draw.js";
import { palette } from "../theme.js";
import { headline } from "./components/headline.js";
import { keyFlight } from "./components/key.js";
import { planCard } from "./components/plan-card.js";
import { programBlock } from "./components/program.js";
import { planIndices } from "./lib/layout.js";
import { bindings } from "./scenes/bindings.js";
import { beats } from "./timing.js";

/** Compile once, keep what works: matching plans share one compiled shader program. */
export const shaderCache = defineComposition({
  name: "compile-once",
  duration: beats.duration * beats.fps,
  build: () => {
    const flights = planIndices.flatMap((index) =>
      (["S", "T"] as const).map((id) => keyFlight(index, id)),
    );
    return compose([
      backdrop(palette.paper),
      ...flights.map((flight) => flight.tether),
      programBlock("T"),
      programBlock("S"),
      ...planIndices.map(planCard),
      ...flights.map((flight) => flight.key),
      ...bindings(),
      ...headline(),
    ]);
  },
});
