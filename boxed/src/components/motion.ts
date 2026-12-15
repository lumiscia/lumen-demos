import { expressions as e, nodes as n, type Num } from "@lumiscia/lumen-shared";
import { light } from "../shaders/light.js";
import { framesPerBeat } from "../timing.js";
import { draw, fill, path, placed } from "./draw.js";
import { add, bg, type Raster } from "./layers.js";

export const beat = e.frame.div(framesPerBeat);
export const decay = (t: Num, rate: number) => e.pow(Math.E, e.num(t).mul(-rate));

export function pop(elapsed: Num) {
  const t = e.max(0, elapsed);
  return decay(t, 8)
    .mul(e.cos(t.mul(9)))
    .oneMinus();
}

export const screenX = (x: Num) => e.num(x).mul(1440).add(960);
export const screenY = (y: Num) => e.num(y).mul(1440).add(720);

export function flash(base: Raster, at: Num, strength = 1) {
  return add(base, bg("#ceeaff"), decay(e.abs(beat.sub(at)), 12).mul(strength));
}

export function glint(base: Raster, x: Num, y: Num, strength: Num = 1) {
  const star = fill(path("M0 -118 L9 -9 L166 0 L9 9 L0 118 L-9 9 L-166 0 L-9 -9 Z"), "#dcffff");
  const point = draw(
    placed(star, screenX(x), screenY(y)),
    placed(star, screenX(x), screenY(y), 45, 0.57),
  );
  return add(base, n.glow({ source: point, radius: 29, threshold: 0.1, intensity: 2.3 }), strength);
}

export function backdrop(t: Num) {
  const clock = e.num(t);
  const stars = n.instance_2d({
    count: 12,
    drawing: n.fill_2d({
      geometry: n.path_2d({ data: "M0 -30 L4 -4 L39 0 L4 4 L0 30 L-4 4 L-39 0 L-4 -4 Z" }),
      paint: "#d8ffff",
    }),
    position: e.vec2(
      e
        .fract(e.instance.mul(0.321).add(clock.mul(e.sin(e.instance).mul(0.04).add(0.08))))
        .mul(2880)
        .sub(480),
      e.sin(e.instance.mul(41)).mul(670).add(720),
    ),
    opacity: e.pow(e.max(0, e.sin(clock.mul(3).add(e.instance))), 3),
  });
  return add(
    light.node({ beat: clock }),
    n.glow({ source: n.render_2d({ drawing: stars }), radius: 30, threshold: 0.15, intensity: 2 }),
  );
}
