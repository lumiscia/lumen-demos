import type { Composition } from "@lumiscia/lumen-shared";
import type { Film } from "../shared/film.js";
import { palette } from "../shared/palette.js";
import { composite, rectangle } from "../shared/scene.js";
import { beats } from "./motion.js";
import { planCard, keyFlight } from "./parts/plans.js";
import { programBlock } from "./parts/program.js";
import { sockets } from "./parts/sockets.js";
import { headline } from "./parts/type.js";

function build(composition: Composition) {
  const flights = [0, 1, 2].flatMap((index) =>
    (["S", "T"] as const).map((id) => keyFlight(composition, index, id)),
  );
  return composite(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    ...flights.map((flight) => flight.tether),
    ...programBlock(composition, "T"),
    ...programBlock(composition, "S"),
    ...[0, 1, 2].flatMap((index) => planCard(composition, index)),
    ...flights.flatMap((flight) => flight.key),
    ...sockets(composition),
    ...headline(composition),
  ]);
}

/** Compile once, keep what works: matching plans share one compiled shader program. */
export const shaderCache: Film = {
  name: "compile-once",
  frames: beats.duration * beats.fps,
  build,
};
