import { expr, nodes as n, vec2 } from "@lumiscia/lumen-sdk";
import {
  expression,
  fields,
  kinds,
  motion,
  palette,
  paper,
  roundedRadius,
  shapes,
  size,
  spec,
} from "@lumen-demos/bench-workload/sections/scale";
import type { Kind, Term } from "@lumen-demos/bench-workload/sections/scale";
import { backdrop, composition } from "../composition.js";

/** Per-shape constants are the instance's data lists; `time` stays Lumen's own. */
const source = (term: Term) =>
  expression(term, (name) => (name === "time" ? "time" : `instance_data('${name}')`));
const number = (term: Term) => expr<number>(source(term));
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(", ")})`;

/** Holds the palette entry `colorIndex` picks; the half step keeps each index inside its key. */
const tint = expr(
  `keyframes(${source(motion.colorIndex)} + 0.5, 'hold', ${palette.map((color, index) => `key(${index}, ${rgb(color)})`).join(", ")})`,
);

/** One instanced white shape per kind, centred on its origin and coloured by the copy's tint. */
function layer(kind: Kind) {
  const group = shapes.filter((shape) => shape.kind === kind);
  const geometry = n.shape_2d({
    geometry_kind: kind === "ellipse" ? "ellipse" : "rectangle",
    width: size,
    height: size,
    border_radius: kind === "rounded" ? roundedRadius : 0,
    position: vec2(-size / 2, -size / 2),
  });
  return n.instance_2d({
    drawing: n.fill_2d({ geometry, paint: "#ffffff" }),
    count: group.length,
    data: Object.fromEntries(
      fields.map((field) => [field, group.map((shape) => shape.data[field])]),
    ),
    position: vec2(number(motion.x), number(motion.y)),
    scale: vec2(number(motion.scaleX), number(motion.scaleY)),
    rotation: number(motion.rotation),
    opacity: number(motion.opacity),
    tint,
  });
}

export const create = () =>
  composition(spec).addOutput(
    n.raster_multimerge({
      layers: [
        backdrop(spec, paper),
        n.render_2d({ drawing: n.merge_2d({ drawings: kinds.map(layer) }) }),
      ],
    }),
  );
