import type { DemoDefinition } from "../../shared/demo.js";
import { palette } from "../../shared/design/palette.js";
import { createScene, rectangle } from "../../shared/graph/scene.js";
import { move } from "./motion/easing.js";
import { reveal } from "./motion/reveal.js";
import { burst } from "./scenes/burst.js";
import { unfold } from "./scenes/unfold.js";
import { release } from "./scenes/release.js";

function create() {
  const composition = createScene("Direction / shape reveals", 8);
  const diameter = `max(1, round(${move(0, 3600, 66, 19, "in_out_cubic")}))`;
  const aperture = rectangle(composition, {
    geometry_kind: "ellipse",
    width: `=${diameter}` as const,
    height: `=${diameter}` as const,
    position: `=vec2(1280 - ${diameter} / 2, 540 - ${diameter} / 2)` as const,
    fill_paint: palette.paper,
    opacity: `=${move(0, 1, 66, 1, "linear")}` as const,
  });
  const sweep = rectangle(composition, {
    width: 2400,
    height: 1800,
    position: `=vec2(${move(2400, -250, 141, 19, "in_out_cubic")}, -350)` as const,
    rotation: -8,
    fill_paint: palette.paper,
  });
  const first = reveal(composition, burst(composition), unfold(composition), aperture);
  const final = reveal(composition, first, release(composition), sweep);
  const output = composition.addNode({ type: "media_output" });
  composition.connect(final, output, { toPort: "source" });
  return composition;
}

export default {
  id: "direction",
  title: "Make room",
  description: "Eased shape bursts, unfolding panels, and geometric reveals.",
  durationSeconds: 8,
  fps: 30,
  width: 1920,
  height: 1080,
  posterFrame: 48,
  create,
} satisfies DemoDefinition;
