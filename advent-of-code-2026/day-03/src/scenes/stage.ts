import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { group, unshaded, type Raster, type Scene } from "../lib/nodes.js";
import { CREST, HILL, VIEW } from "../layout.js";
import { SIZE } from "../puzzle.js";
import { atmosphereShader } from "../shaders/atmosphere.js";
import { GROOVE, SKY, SNOW } from "../theme.js";
import { CUE, FPS, TITLE } from "../timing.js";
import { lights } from "./lights.js";
import { trees, wood } from "./trees.js";

const RAD = Math.PI / 180;

/** Level throughout: it eases nearer over the opening, then drifts gently nearer and back. */
function camera(): Scene {
  const back = e
    .tween(1.1, 1, 0, CUE.count, "in_out_sine")
    .add(e.sin(e.frame.mul(0.0075)).mul(0.008))
    .mul(VIEW.distance);
  const [x, y, z] = VIEW.target;
  return n.camera_3d({
    position: e.vec3(
      0,
      back.mul(Math.sin(VIEW.elevation * RAD)).add(y),
      back.mul(Math.cos(VIEW.elevation * RAD)).add(z),
    ),
    look_at: true,
    target: [x, y, z],
    fov: VIEW.fov,
    near: 1,
    far: 80,
  });
}

/** The snowfield: a broad rounded hilltop. */
function snowfield(): Scene {
  const profile = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return `${(u * HILL.radius * 100).toFixed(1)} ${(u ** 3 * HILL.drop * 100).toFixed(1)}`;
  });
  return n.lathe_3d({
    geometry: n.path_2d({ data: `M ${profile.join(" L ")}` }),
    segments: 96,
    position: [0, HILL.top, 0],
    scale: [1, 1, HILL.depth],
    material: n.material_3d({
      color: SNOW,
      roughness: 1,
      emissive: 0.12,
      double_sided: true,
      cast_shadows: false,
    }),
  });
}

/** The map's cells, ruled into the snow a line at a time as the map is explained. */
function grid(): Scene {
  const half = SIZE / 2;
  const line = (i: number, across: boolean): Scene => {
    const at = i - half;
    const grown = e.tween(0, 1, CUE.map + i * 4 + (across ? 0 : 10), 34, "out_cubic");
    const middle = grown.mul(half).sub(half);
    const span = grown.mul(SIZE);
    return n.shape_3d({
      size: [1, 0.012, 1],
      position: across ? e.vec3(middle, 0.008, at) : e.vec3(at, 0.008, middle),
      scale: across ? e.vec3(span, 1, 0.035) : e.vec3(0.035, 1, span),
      material: unshaded(GROOVE, 0.75),
    });
  };
  return group(
    ...Array.from({ length: SIZE + 1 }, (_, i) => [line(i, true), line(i, false)]).flat(),
  );
}

/** A low sun from the left that casts the shadows, and the sky's blue from the right. */
const sun = (): Scene[] => [
  n.light_3d({
    rotation: [-44, -38, 0],
    intensity: 2.7,
    color: "#FFF6E4",
    cast_shadows: true,
    shadow_distance: 40,
    shadow_softness: 0.1,
  }),
  n.light_3d({ rotation: [-40, 70, 0], intensity: 1.1, color: "#5C9BFF" }),
];

/** The forest in 3D under the winter sky, with snow falling, its edges darkened for the text. */
export function stage(): Raster {
  const scene = n.render_3d({
    supersample: 2,
    environment: 0.3,
    scene: group(camera(), ...sun(), snowfield(), grid(), wood(), trees(), lights()),
  });
  return {
    ...atmosphereShader.node({
      ...SKY,
      crest: CREST,
      seconds: e.frame.div(FPS),
      veil: e.tween(1, 0, TITLE.out, 30, "in_out_sine"),
    }),
    inputs: { source: [scene.out.color] },
  };
}
