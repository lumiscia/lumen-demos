import { around, Mesh } from "../lib/mesh.js";
import { falls, ground, land } from "./land.js";
import { boulder, pine, tower } from "./props.js";

/** What stands on each lobe, at `angle` degrees round from the lobe's middle and `r` out. */
const LOBE = [
  { angle: -14, r: 1.42, make: () => pine(1.15, 1) },
  { angle: 12, r: 1.08, make: () => pine(0.85, 2) },
  { angle: -36, r: 1.0, make: () => pine(0.7, 3) },
  { angle: 26, r: 1.6, make: () => boulder(0.36, 4) },
] as const;

/** The island whole: its land, its falls, the tower at its middle and a lobe's worth of things, thrice. */
export function island(): Mesh {
  const lobe = new Mesh();
  for (const { angle, r, make } of LOBE) {
    const [x, , z] = around(angle, r);
    const y = ground(angle, r) - 0.04;
    lobe.put(make(), (v) => [v[0] + x, v[1] + y, v[2] + z]);
  }
  return new Mesh().put(land()).put(falls().thrice()).put(lobe.thrice()).put(tower());
}
