import { fonts } from "@lumen-demos/fonts";
import type { Demo } from "@lumen-demos/tooling";
import { palette } from "./shared/palette.js";
import { createScene, finish, rectangle } from "./shared/scene.js";
import { beats } from "./motion.js";
import { planCard, keyFlight } from "./parts/plans.js";
import { programBlock } from "./parts/program.js";
import { sockets } from "./parts/sockets.js";
import { headline } from "./parts/type.js";

function create() {
  const composition = createScene("Program cache / compile once, keep what works", beats.duration);
  const flights = [0, 1, 2].flatMap((index) =>
    (["S", "T"] as const).map((id) => keyFlight(composition, index, id)),
  );
  return finish(composition, [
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

export default {
  id: "shader-cache",
  title: "Compile once. Keep what works.",
  description:
    "Plans with matching shader descriptors share one compiled program; a frame that only changes a texture rebuilds its bind group and skips the unchanged uniform write.",
  fonts,
  create,
} satisfies Demo;
