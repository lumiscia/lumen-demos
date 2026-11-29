import { defineComposition, nodes as n } from "@lumiscia/lumen-shared";
import { backdrop } from "../components/primitives.js";
import { headline } from "./components/headline.js";
import { keyFlight } from "./components/key.js";
import { planCard } from "./components/plan-card.js";
import { programBlock } from "./components/program.js";
import { bindings } from "./scenes/bindings.js";
import { beats } from "./timing.js";

/** Compile once, keep what works: matching plans share one compiled shader program. */
export const shaderCache = defineComposition({
  name: "compile-once",
  duration: beats.duration * beats.fps,
  build: () => {
    const flights = [0, 1, 2].flatMap((index) =>
      (["S", "T"] as const).map((id) => keyFlight(index, id)),
    );
    return n.raster_multimerge({
      layers: [
        backdrop(),
        ...flights.map((flight) => flight.tether),
        ...programBlock("T"),
        ...programBlock("S"),
        ...[0, 1, 2].flatMap((index) => planCard(index)),
        ...flights.flatMap((flight) => flight.key),
        ...bindings(),
        ...headline(),
      ],
    });
  },
});
