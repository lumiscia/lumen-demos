import * as THREE from "three";
import { image, type ImageName } from "../lib/assets.js";
import { baselineOffset } from "../lib/fonts.js";
import type { Stage } from "../lib/three.js";

// The box, booklet and disc as image planes, as in the Lumen package's packaging.ts. One unit is
// one frame high at the focal plane.
export interface Pose {
  x: number;
  y: number;
  size: number;
  yaw: number;
  pitch: number;
  roll: number;
}
export type Product = "carton" | "booklet" | "disc";
export type Poses = Partial<Record<Product, Pose | undefined>>;

const boxDepth = 0.196;

type Artwork = (name: ImageName) => THREE.Texture;

/** The booklet's cover: the guide art with its printed band of type along the bottom. */
function guideCover() {
  const canvas = document.createElement("canvas");
  canvas.width = 896;
  canvas.height = 1120;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image("guide"), 0, 0);
  const line = (content: string, y: number, size: number, color: string) => {
    ctx.font = `400 ${size}px Anton`;
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(content, 448, y + baselineOffset("Anton", size));
  };
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 784, 896, 224);
  line("TYPESCRIPT + RUST", 892, 100, "#051346");
  ctx.fillStyle = "#061548";
  ctx.fillRect(0, 1008, 896, 112);
  line("QUICK START GUIDE", 1063, 65, "#ffffff");
  return canvas;
}

function plane(
  map: THREE.Texture,
  width: number,
  options: { transparent?: boolean } = {},
): THREE.Mesh {
  const source = map.image as { width: number; height: number };
  const geometry = new THREE.PlaneGeometry(width, (width * source.height) / source.width);
  const material = new THREE.MeshBasicMaterial({ map, transparent: options.transparent ?? false });
  return new THREE.Mesh(geometry, material);
}

function faces(map: Artwork, front: ImageName, depth: number) {
  const group = new THREE.Group();
  const cover = plane(map(front), 0.8);
  cover.position.z = depth / 2;
  const back = plane(map("back"), 0.8);
  back.position.z = -depth / 2;
  back.rotation.y = Math.PI;
  group.add(cover, back);
  for (const side of [-1, 1]) {
    const spine = plane(map("spine"), boxDepth);
    spine.scale.x = depth / boxDepth;
    spine.position.x = side * 0.4;
    spine.rotation.y = (side * Math.PI) / 2;
    const top = plane(map("top"), 0.8);
    top.scale.y = depth / boxDepth;
    top.position.y = side * 0.5;
    top.rotation.x = (-side * Math.PI) / 2;
    group.add(spine, top);
  }
  return group;
}

function disc(map: Artwork) {
  const group = new THREE.Group();
  const front = plane(map("disc"), 2, { transparent: true });
  const back = plane(map("silver"), 2, { transparent: true });
  back.rotation.y = Math.PI;
  group.add(front, back);
  return group;
}

function apply(object: THREE.Object3D, pose: Pose | undefined) {
  object.visible = pose !== undefined;
  if (!pose) return;
  object.position.set(pose.x, -pose.y, 0);
  object.scale.setScalar(pose.size);
  object.rotation.set(pose.pitch, pose.yaw, -pose.roll, "YXZ");
}

/** A stage holding the products, posed at each beat by `poses`. */
export function packaging(products: readonly Product[], poses: (beat: number) => Poses) {
  return (renderer: THREE.WebGLRenderer): Stage => {
    // Unlit planes show their art as is: no colour conversion on the way in or out.
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    // The booklet and carton share their back, top and spine artwork on this GPU context.
    const textures = new Map<ImageName, THREE.Texture>();
    const map: Artwork = (name) => {
      const cached = textures.get(name);
      if (cached) return cached;
      const texture = new THREE.Texture(name === "guide" ? guideCover() : image(name));
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      texture.needsUpdate = true;
      textures.set(name, texture);
      return texture;
    };
    const objects = new Map<Product, THREE.Object3D>();
    for (const product of products) {
      const object =
        product === "carton"
          ? faces(map, "cover", boxDepth)
          : product === "booklet"
            ? faces(map, "guide", 0.036)
            : disc(map);
      objects.set(product, object);
      scene.add(object);
    }
    const camera = new THREE.PerspectiveCamera(
      (2 * Math.atan(0.5 / 1.7) * 180) / Math.PI,
      4 / 3,
      0.01,
      100,
    );
    camera.position.set(0, 0, 1.7);
    camera.lookAt(0, 0, 0);
    return {
      scene,
      camera,
      update(beat) {
        const posed = poses(beat);
        for (const [product, object] of objects) apply(object, posed[product]);
      },
      dispose() {
        for (const texture of textures.values()) texture.dispose();
        scene.traverse((node) => {
          if (node instanceof THREE.Mesh) {
            node.geometry.dispose();
            const material = node.material as THREE.MeshBasicMaterial;
            material.dispose();
          }
        });
      },
    };
  };
}
