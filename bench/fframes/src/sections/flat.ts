import * as m from "@lumen-demos/bench-workload/sections/motion";
import * as s from "@lumen-demos/bench-workload/sections/scale";
import { startup } from "@lumen-demos/bench-workload/sections/startup";
import type { Expression, SectionSource } from "../source.js";
import { num, rect, rust, str, svg, text, transform } from "../source.js";

export const startupSource = (): SectionSource => ({
  frame: svg(
    rect(0, 0, 1920, 1080, startup.background) +
      text({ ...startup, content: startup.text }, startup.ink),
  ),
});

/** Each layer's transform and opacity, with every repeated subexpression evaluated once. */
export function motionSource(): SectionSource {
  const bindings = new Map<string, string>();
  const scalar = (value: Expression) =>
    rust(value, undefined, (expression) => {
      const existing = bindings.get(expression);
      if (existing) return existing;
      const name = `motion_${bindings.size}`;
      bindings.set(expression, name);
      return name;
    });
  const layers = m.layers.map((layer) => {
    const pose = transform(
      [layer.x, layer.y, layer.rotation, layer.scaleX, layer.scaleY].map(scalar),
    );
    const drawing =
      layer.kind === "text"
        ? text({ ...layer, x: 0, y: 0 }, layer.color)
        : layer.kind === "rectangle"
          ? rect(0, 0, layer.width, layer.height, layer.color, layer.radius)
          : `<ellipse cx="${layer.width / 2}" cy="${layer.height / 2}" rx="${layer.width / 2}" ry="${layer.height / 2}" fill=${str(layer.color)}/>`;
    return `<g transform={${pose}} opacity={${scalar(layer.opacity)}}>${drawing}</g>`;
  });
  return {
    frame: `{
            ${Array.from(bindings, ([expression, name]) => `let ${name}: f64 = ${expression};`).join("\n            ")}
            ${svg(layers.join("\n"))}
        }`,
  };
}

/** One SVG shape per workload shape, posed by the shared motion terms over its own fields. */
export function scaleSource(): SectionSource {
  const { motion, size, kinds, fields, shapes } = s;
  const pose = transform(
    [motion.x, motion.y, motion.rotation, motion.scaleX, motion.scaleY].map((value) => rust(value)),
  );
  const kind = (name: (typeof kinds)[number]) => kinds.indexOf(name);
  return {
    items: `const SHAPES: [(usize, [f64; ${fields.length}]); ${shapes.length}] = [
${shapes.map(({ kind, data }) => `    (${kinds.indexOf(kind)}, [${fields.map((field) => num(data[field])).join(", ")}]),`).join("\n")}
];
const PALETTE: [&str; ${s.palette.length}] = [${s.palette.map(str).join(", ")}];`,
    frame: `{
            let shapes = SHAPES.iter().map(|&(kind, [${fields.join(", ")}])| {
                let transform = ${pose};
                let opacity = ${rust(motion.opacity)};
                let color = PALETTE[(${rust(motion.colorIndex)}) as usize];
                match kind {
                    ${kind("ellipse")} => svgr!(<ellipse transform={transform} opacity={opacity} rx="${size / 2}" ry="${size / 2}" fill={color}/>),
                    ${kind("rounded")} => svgr!(<rect transform={transform} opacity={opacity} x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="${s.roundedRadius}" fill={color}/>),
                    _ => svgr!(<rect transform={transform} opacity={opacity} x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" fill={color}/>),
                }
            }).collect::<Svgr>();
            ${svg(rect(0, 0, 1920, 1080, s.paper) + "{shapes}")}
        }`,
  };
}
