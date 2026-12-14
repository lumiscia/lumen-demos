import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import type { Scene } from "../lib/nodes.js";
import { loop } from "../lib/loop.js";

/** How far out the islets ride, how high, how far they drift up and down and rock, and where the first is. */
const RADIUS = 2.85;
const HEIGHT = -0.95;
const BOB = 0.13;
const ROCK = 7;
const FIRST = 100;

const RAD = Math.PI / 180;

/**
 * Three copies of `islet` drifting with the island, a third of a turn apart. Each bobs a third of
 * a bob behind the one before it, at four thirds of a bob a loop, so when the island has turned a
 * third every islet is where the next one was, as high and as tilted.
 */
export function islets(islet: Scene): Scene {
  const bob = loop.mul(4 / 3).add(e.instance.mul((2 * Math.PI) / 3));
  const angle = e.instance.mul(120).add(FIRST);
  return n.instance_3d({
    count: 3,
    position: e.vec3(
      e.cos(angle.mul(RAD)).mul(RADIUS),
      e.sin(bob).mul(BOB).add(HEIGHT),
      e.sin(angle.mul(RAD)).mul(-RADIUS),
    ),
    rotation: e.vec3(e.cos(bob).mul(ROCK), angle, e.sin(bob).mul(ROCK * 0.6)),
    scene: islet,
  });
}
