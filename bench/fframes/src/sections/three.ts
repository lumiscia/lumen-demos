import { lightDirection, primitives, scene, spec } from "@lumen-demos/bench-workload/sections/3d";
import { num, str } from "../source.js";

const vec = (point: readonly number[]) => `Vec3::new(${point.map(num).join(", ")})`;
const color = (hex: string) => `0x${hex.slice(1)}_u32`;

export function threeSource(): string {
  const { ground, camera, lights, text, material } = scene;
  return `
use fframes::three_d::{Background, Camera, Geometry, Light, Model, Node, NodeId, Quat, Renderer, Scene, Shadow, Material, Vec3};
use std::{error::Error, fs, path::Path};

pub struct Three {
    scene: Scene,
    animated: [NodeId; ${primitives.length}],
    renderer: Renderer,
}

impl Three {
    pub fn load(root: &Path) -> Result<Self, Box<dyn Error>> {
        let mut scene = Scene::new().background(Background::Color(${color(scene.background)}.into()));
        let chair = Model::from_gltf(&fs::read(root.join(${str(scene.chair.file)}))?)?;
        chair.add_to(&mut scene, None);
        scene.add(Node::mesh(
            Geometry::plane(${num(ground.size)}, ${num(ground.size)}),
            Material::standard(${color(ground.color)}).roughness(${num(ground.roughness)}),
        ).rotate_x(-std::f32::consts::FRAC_PI_2).shadows(false, true));
        let font = fs::read(root.join("assets/Geist.ttf"))?;
        let glyphs = Geometry::text_shapes(&font, ${str(text.content)}, ${num(text.size)}, 0.0)?;
        let title = Geometry::merge(glyphs.iter().flat_map(|glyph| glyph.shapes.iter().map(move |shape|
            Geometry::extrude_shape(shape, ${num(text.depth)}, ${num(text.bevel)}, ${text.bevelSegments})
                .translate(glyph.origin.x, glyph.origin.y, 0.0)
        )));
        let bounds = title.bounds();
        scene.add(Node::mesh(title, Material::standard(${color(text.color)}).roughness(${num(text.roughness)}))
            .with_position(${vec(text.position)} - Vec3::new((bounds.min.x + bounds.max.x) / 2.0, 0.0, (bounds.min.z + bounds.max.z) / 2.0)));
        scene.add(Node::light(Light::ambient(0xffffff_u32, ${num(lights.ambient.intensity)})));
        scene.add(Node::light(Light::directional(0xffffff_u32, ${num(lights.key.intensity)}, -${vec(lightDirection(lights.key.rotation))})
            .with_shadow(Shadow { map_size: ${lights.key.shadowMapSize}, softness: ${num(lights.key.shadowSoftness / ((2 * lights.key.shadowExtent) / lights.key.shadowMapSize))}, ..Default::default() })));
        scene.add(Node::light(Light::directional(0xffffff_u32, ${num(lights.fill.intensity)}, -${vec(lightDirection(lights.fill.rotation))})));
        let animated = [${primitives
          .map(
            ({ shape, color: hex }) =>
              `scene.add(Node::mesh(${
                {
                  box: "Geometry::cuboid(1.0, 1.0, 1.0)",
                  sphere: "Geometry::sphere(0.5, 64, 32)",
                  cylinder: "Geometry::cylinder(0.5, 0.5, 1.0, 64)",
                  torus: "Geometry::torus(0.375, 0.125, 32, 96)",
                }[shape]
              }, Material::standard(${color(hex)}).roughness(${num(material.roughness)})))`,
          )
          .join(",\n")}];
        Ok(Self { scene, animated, renderer: Renderer::new(1920, 1080) })
    }

    pub fn uses_gpu(&self) -> bool { self.renderer.uses_gpu() }

    pub fn image(&self, time: f32) -> fframes::media::ImageData<'static> {
        let mut scene = self.scene.clone();
        ${primitives
          .map(
            (p, i) => `{
            let node = scene.get_mut(self.animated[${i}]).unwrap();
            let angle = (${num(p.phase)}_f32 + ${num(p.orbit)} * time).to_radians();
            let bob = ${num(p.bob)} * (std::f32::consts::TAU * time / ${num(p.bobPeriod)} + ${num(p.phase)}_f32.to_radians()).sin();
            let size = ${num(p.size)} * super::out_cubic(((time - ${num(p.enter)}) / ${num(scene.enterDuration)}).clamp(0.0, 1.0) as f64) as f32;
            node.position = Vec3::new(angle.sin() * ${num(p.radius)}, ${num(p.height)} + bob, angle.cos() * ${num(p.radius)});
            node.rotation = Quat::from_rotation_y((time * ${num(p.spin[1])}).to_radians()) * Quat::from_rotation_x((time * ${num(p.spin[0])}).to_radians());
            ${p.shape === "torus" ? "node.rotation *= Quat::from_rotation_x(std::f32::consts::FRAC_PI_2);" : ""}
            node.scale = Vec3::splat(size);
            node.visible = size > 0.0;
        }`,
          )
          .join("\n")}
        let ease = super::sine((time / ${num(spec.seconds)}) as f64) as f32;
        let angle = (${num(camera.azimuth[0])}_f32 + ${num(camera.azimuth[1] - camera.azimuth[0])} * ease).to_radians();
        let mut camera = Camera::perspective(${num(camera.fov)})
            .at(angle.sin() * ${num(camera.radius)}, ${num(camera.height[0])} + ${num(camera.height[1] - camera.height[0])} * ease, angle.cos() * ${num(camera.radius)})
            .look_at(${vec(camera.target)});
        camera.near = ${num(camera.near)};
        camera.far = ${num(camera.far)};
        self.renderer.render(&scene, &camera)
    }
}
`;
}
