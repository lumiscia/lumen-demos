use super::{Key, out_cubic, sample};
use fframes::three_d::{
    Background, Camera, Geometry, Light, Material, Model, Node, NodeId, Quat, Renderer, Scene,
    Shadow, ToneMapping, Vec2, Vec3,
};
use std::{error::Error, f32::consts::FRAC_PI_2, fs, path::Path, sync::Arc};

pub enum Solid {
    Box,
    Sphere,
    Cylinder,
    Torus,
}

/// A primitive circling the chair. Angles in degrees, times in seconds.
pub struct Primitive {
    pub solid: Solid,
    pub color: u32,
    pub size: f32,
    pub radius: f32,
    pub phase: f32,
    pub orbit: f32,
    pub height: f32,
    pub bob: f32,
    pub bob_period: f32,
    /// Degrees a second about X and Y.
    pub spin: [f32; 2],
    pub enter: f32,
}

/// A normal map's own UV repeat and offset on a chair mesh whose UVs carry its base map's.
pub struct Tiling {
    pub node: &'static str,
    pub repeat: [f32; 2],
    pub offset: [f32; 2],
}

pub struct Title {
    pub font: &'static str,
    pub content: &'static str,
    pub size: f32,
    pub depth: f32,
    pub bevel: f32,
    pub bevel_segments: u32,
    /// The horizontal centre of the text on its baseline.
    pub position: [f32; 3],
    pub color: u32,
    pub roughness: f32,
}

pub struct Sun {
    /// The unit vector the light shines along.
    pub direction: [f32; 3],
    pub intensity: f32,
}

pub struct Setup {
    pub background: u32,
    pub chair: &'static str,
    pub normal_tiling: &'static [Tiling],
    pub ground: (f32, u32, f32),
    pub title: Title,
    pub roughness: f32,
    pub metalness: f32,
    pub ambient: f32,
    pub key: Sun,
    pub shadow_map_size: u32,
    /// The radius of the shadow filter in shadow map texels.
    pub shadow_softness: f32,
    pub fill: Sun,
    pub fov: f32,
    pub near: f32,
    pub far: f32,
    pub target: [f32; 3],
    pub radius: f32,
    pub azimuth: &'static [Key],
    pub height: &'static [Key],
    pub enter_duration: f32,
    pub primitives: &'static [Primitive],
}

pub struct Three {
    setup: &'static Setup,
    scene: Scene,
    primitives: Vec<NodeId>,
    renderer: Renderer,
}

impl Three {
    pub fn load(root: &Path, setup: &'static Setup) -> Result<Self, Box<dyn Error>> {
        let mut scene = Scene::new().background(Background::Color(setup.background.into()));
        Model::from_gltf(&fs::read(root.join(setup.chair))?)?.add_to(&mut scene, None);
        for tiling in setup.normal_tiling {
            let material = scene
                .find_mut(tiling.node)
                .and_then(Node::material_mut)
                .ok_or_else(|| format!("{} has no material", tiling.node))?;
            let map = material
                .normal_map
                .as_mut()
                .ok_or_else(|| format!("{} has no normal map", tiling.node))?;
            let mut texture = (**map).clone();
            texture.repeat = Vec2::from(tiling.repeat);
            texture.offset = Vec2::from(tiling.offset);
            *map = Arc::new(texture);
        }

        let (size, color, roughness) = setup.ground;
        scene.add(
            Node::mesh(
                Geometry::plane(size, size),
                Material::standard(color).roughness(roughness),
            )
            .rotate_x(-FRAC_PI_2)
            .shadows(false, true),
        );

        let title = &setup.title;
        let font = fs::read(root.join(title.font))?;
        let glyphs = Geometry::text_shapes(&font, title.content, title.size, 0.0)?;
        let text = Geometry::merge(glyphs.iter().flat_map(|glyph| {
            glyph.shapes.iter().map(|shape| {
                Geometry::extrude_shape(shape, title.depth, title.bevel, title.bevel_segments)
                    .translate(glyph.origin.x, glyph.origin.y, 0.0)
            })
        }));
        let bounds = text.bounds();
        let centre = Vec3::new(
            (bounds.min.x + bounds.max.x) / 2.0,
            0.0,
            (bounds.min.z + bounds.max.z) / 2.0,
        );
        scene.add(
            Node::mesh(
                text,
                Material::standard(title.color).roughness(title.roughness),
            )
            .with_position(Vec3::from(title.position) - centre),
        );

        scene.add(Node::light(Light::ambient(0xffffff, setup.ambient)));
        scene.add(Node::light(
            Light::directional(0xffffff, setup.key.intensity, -Vec3::from(setup.key.direction))
                .with_shadow(Shadow {
                    map_size: setup.shadow_map_size,
                    softness: setup.shadow_softness,
                    ..Default::default()
                }),
        ));
        scene.add(Node::light(Light::directional(
            0xffffff,
            setup.fill.intensity,
            -Vec3::from(setup.fill.direction),
        )));

        let primitives = setup
            .primitives
            .iter()
            .map(|primitive| {
                let geometry = match primitive.solid {
                    Solid::Box => Geometry::cuboid(1.0, 1.0, 1.0),
                    Solid::Sphere => Geometry::sphere(0.5, 64, 32),
                    Solid::Cylinder => Geometry::cylinder(0.5, 0.5, 1.0, 64),
                    Solid::Torus => Geometry::torus(0.375, 0.125, 32, 96),
                };
                let material = Material::standard(primitive.color)
                    .roughness(setup.roughness)
                    .metalness(setup.metalness);
                scene.add(Node::mesh(geometry, material))
            })
            .collect();

        // Lumen and the three.js scenes leave light above 1 clipped, without tone mapping.
        let renderer = Renderer::new(1920, 1080).tone_mapping(ToneMapping::Linear);
        Ok(Self {
            setup,
            scene,
            primitives,
            renderer,
        })
    }

    pub fn uses_gpu(&self) -> bool {
        self.renderer.uses_gpu()
    }

    pub fn image(&self, index: usize, fps: usize) -> fframes::media::ImageData<'static> {
        let setup = self.setup;
        let time = index as f32 / fps as f32;
        let mut scene = self.scene.clone();
        for (primitive, &id) in setup.primitives.iter().zip(&self.primitives) {
            let node = &mut scene[id];
            let angle = (primitive.phase + primitive.orbit * time).to_radians();
            let bob = primitive.bob
                * (std::f32::consts::TAU * time / primitive.bob_period
                    + primitive.phase.to_radians())
                .sin();
            let entered = ((time - primitive.enter) / setup.enter_duration).clamp(0.0, 1.0);
            let size = primitive.size * out_cubic(f64::from(entered)) as f32;
            node.position = Vec3::new(
                angle.sin() * primitive.radius,
                primitive.height + bob,
                angle.cos() * primitive.radius,
            );
            node.rotation = Quat::from_rotation_y((primitive.spin[1] * time).to_radians())
                * Quat::from_rotation_x((primitive.spin[0] * time).to_radians());
            if let Solid::Torus = primitive.solid {
                node.rotation *= Quat::from_rotation_x(FRAC_PI_2);
            }
            node.scale = Vec3::splat(size);
            node.visible = size > 0.0;
        }

        let frame = index as f64;
        let angle = (sample(setup.azimuth, frame) as f32).to_radians();
        let height = sample(setup.height, frame) as f32;
        let mut camera = Camera::perspective(setup.fov)
            .at(
                angle.sin() * setup.radius,
                height,
                angle.cos() * setup.radius,
            )
            .look_at(Vec3::from(setup.target));
        camera.near = setup.near;
        camera.far = setup.far;
        self.renderer.render(&scene, &camera)
    }
}
