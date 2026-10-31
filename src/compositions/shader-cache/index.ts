import type { DemoDefinition } from "../../shared/demo.js";
import { palette } from "../../shared/design/palette.js";
import { createScene, finish, rectangle } from "../../shared/graph/scene.js";
import { reveal } from "./components/reveal.js";
import { repeatedScene } from "./scenes/repeated.js";
import { resourceScene } from "./scenes/resources.js";
import { sharedScene } from "./scenes/shared.js";
import { timing } from "./timing.js";

function create() {
  const composition = createScene(
    "Program cache / compile once, keep moving",
    timing.durationSeconds,
  );
  const shared = reveal(
    composition,
    repeatedScene(composition),
    sharedScene(composition),
    timing.shared,
    timing.sharedTransition,
  );
  return finish(composition, [
    rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    reveal(
      composition,
      shared,
      resourceScene(composition),
      timing.bindings,
      timing.bindingTransition,
    ),
  ]);
}

export default {
  id: "shader-cache",
  title: "Compile once. Keep moving.",
  description:
    "Matching shader descriptors share retained programs; stable bindings and uniform bytes are reused.",
  durationSeconds: timing.durationSeconds,
  fps: timing.fps,
  width: 1920,
  height: 1080,
  posterFrame: 180,
  create,
} satisfies DemoDefinition;
