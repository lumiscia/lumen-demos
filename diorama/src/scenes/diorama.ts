import {
  cos,
  frame,
  instance,
  nodes as n,
  sin,
  vec3,
  type NodeValue,
} from "@lumiscia/lumen-shared";
import type { Pass } from "../lib/glb.js";
import { modelPath, type Model } from "../island/models.js";
import { FRAMES, LOW_H, LOW_W } from "../theme.js";
import { loop } from "../timing.js";

export type Raster = NodeValue<"raster">;
type Scene = NodeValue<"scene">;

/** How far the island turns in a loop: a third of a turn brings each lobe to the next's place. */
const TURN = 120;
/** The island's lean, which it keeps as it turns, and how far it rises and sinks. */
const LEAN = 4;
const BOB = 0.09;

/** The islets beside the island: how far out, how high, and how far they drift up and down. */
const ISLETS = { radius: 2.85, height: -0.95, bob: 0.13, rock: 7, first: 100 } as const;

/** The camera looks down on the island from `ELEVATION` degrees, the view `VIEW` units high. */
const ELEVATION = 24;
const VIEW = 5.4;
const FOCUS = -0.2;
const DISTANCE = 30;

const RAD = Math.PI / 180;

const camera = n.camera_3d({
  projection: "orthographic",
  ortho_height: VIEW,
  position: [0, FOCUS + DISTANCE * Math.sin(ELEVATION * RAD), DISTANCE * Math.cos(ELEVATION * RAD)],
  rotation: [-ELEVATION, 0, 0],
  near: 1,
  far: 80,
});

/**
 * The light the island is shaded by: a key from high on the left, a little in front, and a faint
 * fill from low on the right that picks out the underside. At an intensity of π a face square to a
 * light takes its whole intensity, so the light pass reads as N·L.
 */
const lights = [
  n.light_3d({
    light: "directional",
    rotation: [-42, -40, 0],
    intensity: Math.PI,
    cast_shadows: true,
    shadow_softness: 0.03,
  }),
  n.light_3d({ light: "directional", rotation: [25, 140, 0], intensity: Math.PI * 0.4 }),
];

/**
 * Three islets drifting with the island, each a third of a turn from the next. Each bobs a third
 * of a bob behind the one before it, and a third and a bit times a loop, so that when the island
 * has turned a third, every islet is where the next one was, as high and as tilted.
 */
function islets(model: Scene): Scene {
  const phase = loop.mul(4 / 3).add(instance.mul((2 * Math.PI) / 3));
  const angle = instance.mul(120).add(ISLETS.first);
  return n.instance_3d({
    count: 3,
    position: vec3(
      cos(angle.mul(RAD)).mul(ISLETS.radius),
      sin(phase).mul(ISLETS.bob).add(ISLETS.height),
      sin(angle.mul(RAD)).mul(-ISLETS.radius),
    ),
    rotation: vec3(cos(phase).mul(ISLETS.rock), angle, sin(phase).mul(ISLETS.rock * 0.6)),
    scene: model,
  });
}

/**
 * The diorama as `pass` draws it, small, a pixel of it to each pixel of the art: the island
 * turning a third of a turn each loop, leaning a little and bobbing, with its islets beside it.
 */
export function diorama(pass: Pass): Raster {
  const model = (name: Model) => n.model_3d({ source: modelPath(name, pass) });
  const turning = n.merge_3d({
    rotation: vec3(0, frame.mul(TURN / FRAMES), 0),
    objects: [model("island"), islets(model("islet"))],
  });
  const floating = n.merge_3d({
    position: vec3(0, sin(loop).mul(BOB), 0),
    rotation: [0, 0, LEAN],
    objects: [turning],
  });
  return n.render_3d({
    width: LOW_W,
    height: LOW_H,
    supersample: 1,
    environment: 0,
    scene: n.merge_3d({ objects: [camera, floating, ...(pass === "light" ? lights : [])] }),
  });
}
