import { nodes as n, expressions as e, type Num, type NodeValue } from "@lumiscia/lumen-shared";
import { image, frameSize, type Raster } from "./layers.js";
import { guideCover } from "./print.js";

type Scene = NodeValue<"scene">;
const degreesPerRadian = 180 / Math.PI;
interface Pose {
  x: Num;
  y: Num;
  size: Num;
  yaw: Num;
  pitch: Num;
  roll: Num;
}

// A unit is one frame high at the focal plane. Artwork uses screen coordinates.
function pose(objects: Scene[], { x, y, size, yaw, pitch, roll }: Pose) {
  return n.merge_3d({
    objects,
    position: e.vec3(x, e.num(y).mul(-1), 0),
    scale: e.vec3(size, size, size),
    rotation: e.vec3(
      e.num(pitch).mul(degreesPerRadian),
      e.num(yaw).mul(degreesPerRadian),
      e.num(roll).mul(-degreesPerRadian),
    ),
  });
}

const boxDepth = 0.196;

function faces(front: Raster, depth: number) {
  const back = image("media/packaging/back.png");
  const spine = image("media/packaging/spine.png");
  const top = image("media/packaging/top.png");
  return [
    n.image_plane_3d({ source: front, width: 0.8, position: [0, 0, depth / 2], opaque: true }),
    n.image_plane_3d({
      source: back,
      width: 0.8,
      position: [0, 0, -depth / 2],
      rotation: [0, 180, 0],
      opaque: true,
    }),
    ...[-1, 1].flatMap((side) => [
      n.image_plane_3d({
        source: spine,
        width: boxDepth,
        scale: [depth / boxDepth, 1, 1],
        position: [side * 0.4, 0, 0],
        rotation: [0, side * 90, 0],
        opaque: true,
      }),
      n.image_plane_3d({
        source: top,
        width: 0.8,
        scale: [1, depth / boxDepth, 1],
        position: [0, side * 0.5, 0],
        rotation: [-side * 90, 0, 0],
        opaque: true,
      }),
    ]),
  ];
}

const box = faces(image("media/packaging/cover.png"), boxDepth);
const book = faces(guideCover(), 0.036);
const material = n.material_3d({ unlit: true, double_sided: false });
const cd = [
  n.image_plane_3d({ source: image("media/packaging/disc.png"), width: 2, material }),
  n.image_plane_3d({
    source: image("media/packaging/silver.png"),
    width: 2,
    rotation: [0, 180, 0],
    material,
  }),
];

export const carton = (p: Pose) => pose(box, p);
export const booklet = (p: Pose) => pose(book, p);
export const disc = (p: Pose) => pose(cd, p);

const camera = n.camera_3d({
  position: [0, 0, 1.7],
  look_at: true,
  target: [0, 0, 0],
  fov: 2 * degreesPerRadian * Math.atan(0.5 / 1.7),
  near: 0.01,
});

export function photograph(...objects: Scene[]) {
  return n.render_3d({
    ...frameSize,
    scene: n.merge_3d({ objects: [camera, ...objects] }),
  });
}
