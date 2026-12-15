import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp, ease, radians } from "../lib/math.js";
import type { Stage } from "../lib/three.js";

// The enamel biplane of the Lumen package's depth.ts, lit by a warm key, a pink rim, ambient and a
// studio environment.
type Point = readonly [number, number, number];

function enamel(color: string) {
  const base = new THREE.Color(color);
  return new THREE.MeshStandardMaterial({
    color: base,
    emissive: base.clone().multiplyScalar(0.23),
    roughness: 0.31,
    metalness: 0.15,
  });
}

const sphere = new THREE.SphereGeometry(0.5, 48, 24);
const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 48);

function shape(
  geometry: THREE.BufferGeometry,
  size: Point,
  position: Point,
  material: THREE.Material,
  rotation: Point = [0, 0, 0],
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(...size);
  mesh.position.set(...position);
  mesh.rotation.set(radians(rotation[0]), radians(rotation[1]), radians(rotation[2]), "YXZ");
  return mesh;
}

/** The biplane stage; `update` takes beats since the TEXT MASKS shot began. */
export function biplane(renderer: THREE.WebGLRenderer): Stage {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const red = enamel("#ee1632");
  const yellow = enamel("#ffbe12");
  const black = enamel("#211542");
  const chrome = enamel("#daeaff");
  const oval = (size: Point, position: Point, material: THREE.Material) =>
    shape(sphere, size, position, material);
  const post = (size: Point, position: Point, material: THREE.Material, rotation?: Point) =>
    shape(cylinder, size, position, material, rotation);

  const propeller = new THREE.Group();
  propeller.add(
    oval([0.14, 2.53, 0.07], [0, 0, 1.56], black),
    ...[-1, 1].map((s) => oval([0.098, 0.26, 0.09], [0, 1.1 * s, 1.56], yellow)),
  );
  const airplane = new THREE.Group();
  airplane.add(
    oval([0.92, 0.96, 3.48], [0, 0, -0.16], red),
    oval([0.86, 0.54, 2.95], [0, -0.23, 0.04], yellow),
    oval([0.68, 0.62, 1.28], [0, 0.34, -0.18], black),
    oval([0.61, 0.54, 1.23], [0, 0.4, -0.18], enamel("#1693ed")),
    oval([0.18, 1.02, 0.89], [0, 0.33, -1.57], red),
    oval([0.2, 0.18, 0.62], [0, 0.49, -1.57], chrome),
    oval([1.77, 0.105, 0.68], [0, 0.1, -1.46], yellow),
    post([0.84, 0.37, 0.84], [0, 0, 1.28], black, [90, 0, 0]),
    post([0.88, 0.11, 0.88], [0, 0, 1.43], chrome, [90, 0, 0]),
    oval([0.36, 0.36, 0.4], [0, 0, 1.61], yellow),
    propeller,
    ...[-0.29, 0.81].flatMap((y) => [
      oval([4.84, 0.18, 1.04], [0, y, 0.5], red),
      ...[-1, 1].flatMap((s) => [
        oval([0.39, 0.1, 0.76], [1.95 * s, y + 0.026, 0.5], chrome),
        oval([0.2, 0.12, 0.81], [1.75 * s, y + 0.026, 0.5], yellow),
      ]),
    ]),
    ...[-1, 1].flatMap((s) => [
      post([0.055, 1.12, 0.055], [s * 1.64, 0.26, 0.31], black, [0, 0, s * 9]),
      post([0.055, 1.12, 0.055], [s * 1.64, 0.26, 0.69], black, [0, 0, -s * 9]),
      post([0.064, 0.78, 0.064], [s * 0.57, -0.57, 0.49], black, [0, 0, s * 24]),
      post([0.067, 0.78, 0.067], [s * 0.57, -0.57, -0.61], black, [0, 0, s * 24]),
      oval([0.33, 0.28, 2.27], [s * 0.7, -0.94, 0.12], yellow),
      oval([0.34, 0.15, 2.19], [s * 0.7, -0.99, 0.12], red),
    ]),
  );

  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.54;
  const light = (rotation: Point, color: string, intensity: number) => {
    const pitch = radians(rotation[0]);
    const yaw = radians(rotation[1]);
    const direction = new THREE.Vector3(
      -Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      -Math.cos(yaw) * Math.cos(pitch),
    );
    const key = new THREE.DirectionalLight(color, intensity);
    key.position.copy(direction.multiplyScalar(-10));
    return key;
  };
  scene.add(
    light([-48, 30, 0], "#fff4dd", 2.6),
    light([18, 155, 0], "#ff96cd", 2.1),
    new THREE.AmbientLight("#a7bfff", 0.56),
    airplane,
  );
  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.05, 100);

  return {
    scene,
    camera,
    update(t) {
      const orbit = ease.inOutCubic(clamp((t - 4) / 4, 0, 1));
      const chase = clamp(t - 7, 0, 1);
      const approach = 1 - ease.outQuad(clamp((t - 3.08) / 0.97, 0, 1));
      airplane.visible = t >= 3 && t < 8;
      airplane.rotation.set(
        radians(Math.sin(t * 2) * 8),
        radians(orbit * -255 + 75),
        radians(Math.sin(t * 1.8) * 24 + orbit * 360),
        "YXZ",
      );
      airplane.position.set(
        Math.sin(t * 1.5) * 0.41 - approach * 6,
        Math.sin(t * 2) * 0.26 + 0.16,
        Math.sin(orbit * 3.14) * 1.8 - chase * 1.2,
      );
      propeller.rotation.set(0, 0, radians(t * 467), "YXZ");
      camera.position.set(0, 1.32, chase * 2.6 + 7.9);
      camera.lookAt(0, 0, 0);
    },
    dispose() {
      environment.dispose();
    },
  };
}
