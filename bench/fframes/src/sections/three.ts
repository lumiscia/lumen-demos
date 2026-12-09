import { fontAssets } from "@lumen-demos/bench-workload";
import { lightDirection, primitives, scene } from "@lumen-demos/bench-workload/sections/3d";
import type { Tiling } from "../chair.js";
import type { SectionSource } from "../source.js";
import { num, str, svg, track } from "../source.js";

const array = (values: readonly number[]) => `[${values.map(num).join(", ")}]`;
const color = (hex: string) => `0x${hex.slice(1)}`;
const solids = { box: "Box", sphere: "Sphere", cylinder: "Cylinder", torus: "Torus" } as const;

/** The scene as a `three::Setup`, which `three.rs` builds once and poses each frame. */
export function threeSource(tilings: readonly Tiling[]): SectionSource {
  const { ground, camera, lights, text, material } = scene;
  const { key, fill } = lights;
  const font = fontAssets.find(({ family }) => family === text.font)!;
  return {
    items: `${track("CAMERA_AZIMUTH", camera.azimuth)}
${track("CAMERA_HEIGHT", camera.height)}
const SCENE: three::Setup = three::Setup {
    background: ${color(scene.background)},
    chair: ${str(scene.chair.file)},
    normal_tiling: &[
${tilings.map(({ node, repeat, offset }) => `        three::Tiling { node: ${str(node)}, repeat: ${array(repeat)}, offset: ${array(offset)} },`).join("\n")}
    ],
    ground: (${num(ground.size)}, ${color(ground.color)}, ${num(ground.roughness)}),
    title: three::Title {
        font: "assets/${font.file}",
        content: ${str(text.content)},
        size: ${num(text.size)},
        depth: ${num(text.depth)},
        bevel: ${num(text.bevel)},
        bevel_segments: ${text.bevelSegments},
        position: ${array(text.position)},
        color: ${color(text.color)},
        roughness: ${num(text.roughness)},
    },
    roughness: ${num(material.roughness)},
    metalness: ${num(material.metallic)},
    ambient: ${num(lights.ambient.intensity)},
    key: three::Sun { direction: ${array(lightDirection(key.rotation))}, intensity: ${num(key.intensity)} },
    shadow_map_size: ${key.shadowMapSize},
    shadow_softness: ${num(key.shadowSoftness / ((2 * key.shadowExtent) / key.shadowMapSize))},
    fill: three::Sun { direction: ${array(lightDirection(fill.rotation))}, intensity: ${num(fill.intensity)} },
    fov: ${num(camera.fov)},
    near: ${num(camera.near)},
    far: ${num(camera.far)},
    target: ${array(camera.target)},
    radius: ${num(camera.radius)},
    azimuth: CAMERA_AZIMUTH,
    height: CAMERA_HEIGHT,
    enter_duration: ${num(scene.enterDuration)},
    primitives: &[
${primitives
  .map(
    (p) => `        three::Primitive {
            solid: three::Solid::${solids[p.shape]},
            color: ${color(p.color)},
            size: ${num(p.size)},
            radius: ${num(p.radius)},
            phase: ${num(p.phase)},
            orbit: ${num(p.orbit)},
            height: ${num(p.height)},
            bob: ${num(p.bob)},
            bob_period: ${num(p.bobPeriod)},
            spin: ${array(p.spin)},
            enter: ${num(p.enter)},
        },`,
  )
  .join("\n")}
    ],
};`,
    state: { three: `three::Three::load(root, &SCENE)?` },
    frame: `{
            let image = self.three.as_ref().expect("the 3D scene is built before rendering").image(index, Self::FPS);
            ${svg('<image href={image.href()} width="1920" height="1080"/>')}
        }`,
  };
}
