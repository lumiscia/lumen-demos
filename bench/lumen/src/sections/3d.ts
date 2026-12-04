import { cos, ease, lerp, nodes as n, sin, time, vec3 } from "@lumiscia/lumen-sdk";
import { palette, primitives, scene, spec } from "@lumen-demos/bench-workload/sections/3d";
import type { PaletteColor, Primitive } from "@lumen-demos/bench-workload/sections/3d";
import { backdrop, composition } from "../composition.js";

const radians = Math.PI / 180;

const materials = Object.fromEntries(
  Object.values(palette).map((color) => [
    color,
    n.material_3d({
      color,
      roughness: scene.material.roughness,
      metallic: scene.material.metallic,
    }),
  ]),
) as Record<PaletteColor, ReturnType<typeof n.material_3d>>;

const orbit = ease("in_out_sine", time.div(spec.seconds).clamp(0, 1));
const azimuth = lerp(scene.camera.azimuth[0], scene.camera.azimuth[1], orbit).mul(radians);

const camera = n.camera_3d({
  position: vec3(
    sin(azimuth).mul(scene.camera.radius),
    lerp(scene.camera.height[0], scene.camera.height[1], orbit),
    cos(azimuth).mul(scene.camera.radius),
  ),
  look_at: true,
  target: scene.camera.target,
  fov: scene.camera.fov,
  near: scene.camera.near,
  far: scene.camera.far,
});

const lights = [
  n.light_3d({
    light: "directional",
    rotation: scene.lights.key.rotation,
    intensity: scene.lights.key.intensity,
    cast_shadows: true,
    shadow_distance: 12,
    shadow_softness: scene.lights.key.shadowSoftness,
  }),
  n.light_3d({
    light: "directional",
    rotation: scene.lights.fill.rotation,
    intensity: scene.lights.fill.intensity,
  }),
  // An ambient light of intensity 1 shows the base colour in Lumen, and 1/π of it in three.js.
  n.light_3d({ light: "ambient", intensity: scene.lights.ambient.intensity / Math.PI }),
];

const ground = n.shape_3d({
  shape: "plane",
  size: [scene.ground.size, 1, scene.ground.size],
  material: n.material_3d({ color: scene.ground.color, roughness: scene.ground.roughness }),
});

const title = n.text_3d({
  content: scene.text.content,
  font_family: scene.text.font,
  font_weight: scene.text.weight,
  font_size: scene.text.size,
  depth: scene.text.depth,
  bevel_size: scene.text.bevel,
  bevel_segments: scene.text.bevelSegments,
  alignment_vertical: "baseline",
  position: scene.text.position,
  material: n.material_3d({ color: scene.text.color, roughness: scene.text.roughness }),
});

/** The expression form of `primitivePose`. */
function primitive(p: Primitive) {
  const angle = time.mul(p.orbit).add(p.phase).mul(radians);
  const bob = sin(time.mul((2 * Math.PI) / p.bobPeriod).add(p.phase * radians)).mul(p.bob);
  const size = ease("out_cubic", time.sub(p.enter).div(scene.enterDuration).clamp(0, 1)).mul(
    p.size,
  );
  return n.shape_3d({
    shape: p.shape,
    position: vec3(sin(angle).mul(p.radius), bob.add(p.height), cos(angle).mul(p.radius)),
    rotation: vec3(time.mul(p.spin[0]), time.mul(p.spin[1]), 0),
    scale: vec3(size, size, size),
    material: materials[p.color],
  });
}

export const create = () =>
  composition(spec).addOutput(
    n.raster_multimerge({
      layers: [
        backdrop(spec, scene.background),
        n.render_3d({
          environment: 0,
          scene: n.merge_3d({
            objects: [
              camera,
              ...lights,
              ground,
              n.model_3d({ source: `media/${scene.chair.file}` }),
              title,
              ...primitives.map(primitive),
            ],
          }),
        }),
      ],
    }),
  );
