import { parse } from "opentype.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { fontAssets } from "@lumen-demos/bench-workload";
import { scene, spec } from "@lumen-demos/bench-workload/sections/3d";
import { registerTimeline } from "../../browser.js";
import { createStage } from "./stage.js";
import { titleGeometry } from "./text.js";

interface HyperframesGlobals {
  __hf?: { buildReady?: Record<string, Promise<unknown>> };
}

async function load(): Promise<(seconds: number) => void> {
  const canvas = document.getElementById("stage");
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error("Missing the 3d section's canvas.");
  const font = fontAssets.find((asset) => asset.family === scene.text.font);
  if (!font) throw new Error(`No bundled font ${scene.text.font}.`);
  const [gltf, fontData] = await Promise.all([
    new GLTFLoader().loadAsync(`media/${scene.chair.file}`),
    fetch(`fonts/${font.file}`).then((response) => response.arrayBuffer()),
  ]);
  return createStage(canvas, gltf.scene, titleGeometry(parse(fontData), scene.text));
}

// Frames are drawn from the seek time alone; the first draw waits for the model and font.
let seconds = 0;
let render: ((seconds: number) => void) | undefined;
const ready = load().then((draw) => {
  render = draw;
  draw(seconds);
});
const globals = window as unknown as HyperframesGlobals;
globals.__hf = globals.__hf ?? {};
globals.__hf.buildReady = { ...globals.__hf.buildReady, [spec.id]: ready };

window.addEventListener("hf-seek", (event) => {
  seconds = (event as CustomEvent<{ time: number }>).detail.time;
  render?.(seconds);
});

registerTimeline(spec.id, window.gsap.timeline({ paused: true }));
