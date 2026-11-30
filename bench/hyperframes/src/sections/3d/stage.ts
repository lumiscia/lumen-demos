import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import type { BufferGeometry, Object3D } from "three";
import {
  cameraPosition,
  lightDirection,
  primitivePose,
  primitives,
  scene as layout,
  spec,
} from "@lumen-demos/bench-workload/sections/3d";
import type { ShapeKind, Vec3 } from "@lumen-demos/bench-workload/sections/3d";

const radians = Math.PI / 180;
const { key, fill, ambient } = layout.lights;

const geometries: Record<ShapeKind, BufferGeometry> = {
  box: new BoxGeometry(1, 1, 1),
  sphere: new SphereGeometry(0.5, 64, 32),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 64),
  torus: new TorusGeometry(0.375, 0.125, 32, 96).rotateX(Math.PI / 2),
};

function directional(rotation: Vec3, intensity: number): DirectionalLight {
  const light = new DirectionalLight(0xffffff, intensity);
  const [x, y, z] = lightDirection(rotation);
  light.position.set(-x * 10, -y * 10, -z * 10);
  return light;
}

function keyLight(): DirectionalLight {
  const light = directional(key.rotation, key.intensity);
  light.castShadow = true;
  light.shadow.mapSize.set(key.shadowMapSize, key.shadowMapSize);
  Object.assign(light.shadow.camera, {
    left: -key.shadowExtent,
    right: key.shadowExtent,
    top: key.shadowExtent,
    bottom: -key.shadowExtent,
    near: 1,
    far: 20,
  });
  light.shadow.bias = -0.0005;
  light.shadow.normalBias = 0.02;
  light.shadow.radius = key.shadowSoftness / ((2 * key.shadowExtent) / key.shadowMapSize);
  return light;
}

function shaded<T extends Object3D>(object: T): T {
  object.traverse((child) => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  return object;
}

/** The section's three.js scene on `canvas`; `render(seconds)` draws the frame at that time. */
export function createStage(canvas: HTMLCanvasElement, chair: Object3D, title: BufferGeometry) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(1);
  renderer.setSize(spec.width, spec.height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const camera = new PerspectiveCamera(
    layout.camera.fov,
    spec.width / spec.height,
    layout.camera.near,
    layout.camera.far,
  );
  const world = new Scene();
  world.background = new Color(layout.background);

  const ground = new Mesh(
    new PlaneGeometry(layout.ground.size, layout.ground.size).rotateX(-Math.PI / 2),
    new MeshStandardMaterial({ color: layout.ground.color, roughness: layout.ground.roughness }),
  );
  ground.receiveShadow = true;

  const text = shaded(
    new Mesh(
      title,
      new MeshStandardMaterial({ color: layout.text.color, roughness: layout.text.roughness }),
    ),
  );
  text.position.set(...layout.text.position);

  const shapes = primitives.map((primitive) => {
    const group = new Group();
    group.rotation.order = "YXZ";
    group.add(
      shaded(
        new Mesh(
          geometries[primitive.shape],
          new MeshStandardMaterial({
            color: primitive.color,
            roughness: layout.material.roughness,
            metalness: layout.material.metallic,
          }),
        ),
      ),
    );
    return { primitive, group };
  });

  world.add(
    keyLight(),
    directional(fill.rotation, fill.intensity),
    new AmbientLight(0xffffff, ambient.intensity),
    ground,
    shaded(chair),
    text,
    ...shapes.map(({ group }) => group),
  );

  return (seconds: number) => {
    camera.position.set(...cameraPosition(seconds, spec.seconds));
    camera.lookAt(...layout.camera.target);
    for (const { primitive, group } of shapes) {
      const pose = primitivePose(primitive, seconds);
      group.position.set(...pose.position);
      group.rotation.set(pose.rotation[0] * radians, pose.rotation[1] * radians, 0);
      group.scale.setScalar(pose.scale);
      group.visible = pose.scale > 0;
    }
    renderer.render(world, camera);
  };
}
