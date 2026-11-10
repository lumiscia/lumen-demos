import { Composition, type NodeReference } from "@lumiscia/lumen-shared";
import { Clock, expr } from "./clock.js";
import { EDIT } from "./edit.js";
import { Graph } from "./graph.js";
import { FPS, H, W } from "./palette.js";

const starts = EDIT.map((_, k) => EDIT.slice(0, k).reduce((sum, cut) => sum + cut.length, 0));
const frames = EDIT.reduce((sum, cut) => sum + cut.length, 0);

/** An expression that is 0 during the shots that aren't cut paper and `value` elsewhere. */
function onPaper(value: number): string {
  let source = String(value);
  EDIT.forEach((cut, k) => {
    if (!cut.paper) {
      const start = starts[k]!;
      source = `if(frame >= ${start}, if(frame < ${start + cut.length}, 0, ${source}), ${source})`;
    }
  });
  return source;
}

/** Still paper fibre over the cut-paper shots; everything else is left clean. */
function finish(g: Graph, source: NodeReference): NodeReference {
  const mottle = g.add({ type: "fractal_noise", params: { scale: 520, octaves: 3, seed: 77 } });
  const grain = g.add({
    type: "fractal_noise",
    params: { width: W / 8, height: H, scale: 3, octaves: 2, seed: 5, contrast: 1.5 },
  });
  const fibre = g.fx("resize", grain, { x: 0, y: 0, width: W, height: H, mode: "stretch" });
  const mottled = g.merge(source, mottle, {
    blend_mode: "soft_light",
    opacity: expr(onPaper(0.09)),
  });
  return g.merge(mottled, fibre, { blend_mode: "soft_light", opacity: expr(onPaper(0.12)) });
}

/** The whole film as one graph: every shot feeds a switch that picks the one on screen. */
export function createFilm(): Composition {
  const composition = new Composition({
    metadata: {
      name: "Lumen 0.5.0",
      description: `${(frames / FPS).toFixed(1)}-second launch film for Lumen 0.5.0, built as one Lumen composition.`,
    },
    renderSettings: { width: W, height: H },
    timeline: { fps: FPS, duration_frames: frames },
  });
  const g = new Graph(composition);
  let index = String(EDIT.length - 1);
  for (let k = EDIT.length - 2; k >= 0; k--) index = `if(frame < ${starts[k + 1]}, ${k}, ${index})`;
  const layers = EDIT.map((cut, k) => cut.shot(g, new Clock(starts[k]! - cut.local)));
  const cut = g.add({
    type: "switch",
    params: { selected_layer: expr(index) },
    inputs: { layers },
  });
  g.add({ type: "media_output", inputs: { source: finish(g, cut) } });
  return composition;
}
