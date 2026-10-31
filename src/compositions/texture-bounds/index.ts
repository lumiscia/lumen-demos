import type { DemoDefinition } from "../../shared/demo.js";
import { palette } from "../../shared/design/palette.js";
import { createScene, finish, rectangle } from "../../shared/graph/scene.js";
import { reveal } from "./components/reveal.js";
import { domainScene } from "./scenes/domains.js";
import { fallbackScene } from "./scenes/fallback.js";
import { timing } from "./timing.js";

function create() {
  const composition = createScene(
    "Texture domains / same image, less texture",
    timing.durationSeconds,
  );
  return finish(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    reveal(
      composition,
      domainScene(composition),
      fallbackScene(composition),
      timing.fallback,
      timing.transition,
    ),
  ]);
}

export default {
  id: "texture-bounds",
  title: "Same image. Less texture.",
  description:
    "Bounded canvas-space allocations, timeline unions, and conservative full-frame fallback.",
  durationSeconds: timing.durationSeconds,
  fps: timing.fps,
  width: 1920,
  height: 1080,
  posterFrame: 210,
  create,
} satisfies DemoDefinition;
