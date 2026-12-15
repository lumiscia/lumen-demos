import {
  expressions as e,
  nodes as n,
  type HexColor,
  type NodeValue,
} from "@lumiscia/lumen-shared";
import { beat } from "../components/motion.js";

type Point = [number, number, number];
const enamel = (color: HexColor) =>
  n.material_3d({ color, emissive: 0.23, roughness: 0.31, metallic: 0.15 });
const red = enamel("#ee1632"),
  yellow = enamel("#ffbe12"),
  black = enamel("#211542"),
  chrome = enamel("#daeaff");
const oval = (size: Point, position: Point, material: NodeValue<"material">) =>
  n.shape_3d({ shape: "sphere", size, position, material });
const post = (
  size: Point,
  position: Point,
  material: NodeValue<"material">,
  rotation: Point = [0, 0, 0],
) => n.shape_3d({ shape: "cylinder", size, position, rotation, material });

// The plane flies in three beats into the two-shot flight.
export function depth(start: number): NodeValue<"raster"> {
  const t = beat.sub(start);
  const orbit = e.in_out_cubic(e.clamp(t.sub(4).div(4), 0, 1));
  const chase = t.sub(7).clamp(0, 1);
  const approach = e.out_quad(t.sub(3.08).div(0.97).clamp(0, 1)).oneMinus();
  const airplane = n.merge_3d({
    rotation: e.vec3(
      e.sin(t.mul(2)).mul(8),
      orbit.mul(-255).add(75),
      e.sin(t.mul(1.8)).mul(24).add(orbit.mul(360)),
    ),
    position: e.vec3(
      e.sin(t.mul(1.5)).mul(0.41).sub(approach.mul(6)),
      e.sin(t.mul(2)).mul(0.26).add(0.16),
      e.sin(orbit.mul(3.14)).mul(1.8).sub(chase.mul(1.2)),
    ),
    objects: [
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
      n.merge_3d({
        rotation: e.vec3(0, 0, t.mul(467)),
        objects: [
          oval([0.14, 2.53, 0.07], [0, 0, 1.56], black),
          ...[-1, 1].map((s) => oval([0.098, 0.26, 0.09], [0, 1.1 * s, 1.56], yellow)),
        ],
      }),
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
    ],
  });
  return n.render_3d({
    width: 640,
    height: 480,
    supersample: 2,
    environment: 0.54,
    scene: n.merge_3d({
      visible: t.gte(3).and(t.lt(8)),
      objects: [
        n.camera_3d({
          position: e.vec3(0, 1.32, chase.mul(2.6).add(7.9)),
          target: [0, 0, 0],
          look_at: true,
          fov: 35,
        }),
        n.light_3d({
          rotation: [-48, 30, 0],
          color: "#fff4dd",
          intensity: 2.6,
        }),
        n.light_3d({
          rotation: [18, 155, 0],
          color: "#ff96cd",
          intensity: 2.1,
        }),
        n.light_3d({ light: "ambient", color: "#a7bfff", intensity: 0.56 }),
        airplane,
      ],
    }),
  });
}
