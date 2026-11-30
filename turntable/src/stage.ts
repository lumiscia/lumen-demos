import { frame, nodes as n, vec3 } from "@lumiscia/lumen-shared";

import { EDGE, FRAMES, H, LIGHT, PAPER, STAGE_X, W, type Layer, type Scene } from "./theme.js";

/** The seamless studio sweep: a soft pool of light behind the model, falling off to the edges. */
export function backdrop(): Layer {
  return n.shape({
    geometry_kind: "rectangle",
    position: [0, 0],
    width: W,
    height: H,
    fill_paint: {
      type: "radial",
      units: "user_space",
      center: [STAGE_X, H * 0.46],
      radius: [W * 0.62, H * 0.8],
      stops: [
        [0, LIGHT],
        [0.45, PAPER],
        [1, EDGE],
      ],
    },
  });
}

const camera = n.camera_3d({
  position: [0, 1.0, 3.5],
  look_at: true,
  target: [0, 0.3, 0],
  fov: 24,
  near: 0.1,
  far: 20,
});

const shadowed = { cast_shadows: true, shadow_distance: 4.5 } as const;

/**
 * Studio lighting: a key from high front-left that casts no shadow, a ring of dim lights from almost
 * overhead whose shadows overlap into one soft pool under the model, a light from straight above
 * for crisp contact where it touches the floor, and a cool rim from behind that lifts it off the sweep.
 */
const lights: Scene[] = [
  n.light_3d({
    light: "directional",
    rotation: [-58, -30, 0],
    intensity: 1.5,
    color: "#FFF8EE",
  }),
  ...[0, 60, 120, 180, 240, 300].map((yaw) =>
    n.light_3d({
      light: "directional",
      rotation: [-70, yaw, 0],
      intensity: 0.3,
      shadow_softness: 0.12,
      ...shadowed,
    }),
  ),
  n.light_3d({
    light: "directional",
    rotation: [-89, 0, 0],
    intensity: 0.3,
    shadow_softness: 0.03,
    ...shadowed,
  }),
  n.light_3d({
    light: "directional",
    rotation: [-25, 160, 0],
    intensity: 1.0,
    color: "#F2F5FF",
  }),
];

/** The floor, which shows only the shadows on it so the sweep behind stays seamless. */
const floor = n.shape_3d({
  shape: "plane",
  size: [8, 1, 8],
  material: n.material_3d({ shadow_catcher: true }),
});

/** The product turning once a loop, at an even pace so the last frame runs into the first. */
export function turntable(model: string): Layer {
  const turning = n.merge_3d({
    rotation: vec3(0, frame.mul(360 / FRAMES).sub(30), 0),
    objects: [n.model_3d({ source: model })],
  });
  const render = n.render_3d({
    supersample: 2,
    environment: 0.6,
    tone_mapping: "agx",
    exposure: 0.25,
    scene: n.merge_3d({ objects: [camera, ...lights, floor, turning] }),
  });
  return n.transform({ translate_x: STAGE_X - W / 2, source: render });
}
