import type { DemoDefinition } from "../src/shared/demo.js";
import { createFilm, frames } from "./film.js";
import { FPS, H, W } from "./kit.js";

export default {
  id: "a-video-is-a-file",
  title: "A video is a file",
  description:
    "What Lumen is, cut to the sixteenth notes of a 170 BPM track and printed in its own JSON.",
  durationSeconds: frames / FPS,
  fps: FPS,
  width: W,
  height: H,
  posterFrame: 473,
  create: createFilm,
} satisfies DemoDefinition;
