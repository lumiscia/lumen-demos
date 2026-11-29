import { float } from "../lib/wgsl.js";
import { CHART } from "../theme.js";

/**
 * The flat backdrop: the sky, a lower band and the ground the bars stand on, with the sun and a
 * crescent moon on one orbit half a day apart. The sun is overhead at noon, sets on the left at dusk and rises on the
 * right at dawn. A slanted edge sweeps each new phase in over the old one.
 */
export const BACKDROP_WGSL = /* wgsl */ `
const BASE: f32 = ${float(CHART.base)};
const FLOOR: f32 = BASE - ${float(CHART.floor)};
const BAND: f32 = FLOOR - 200.0;
const ORBIT_CENTRE: vec2<f32> = vec2<f32>(820.0, BASE);
const ORBIT: vec2<f32> = vec2<f32>(760.0, 650.0);
const SUN: f32 = 74.0;
const EDGE: vec2<f32> = vec2<f32>(0.951, -0.309);

fn orbit(day: f32) -> vec2<f32> {
  let a = -TAU * day;
  return ORBIT_CENTRE + ORBIT * vec2<f32>(sin(a), -cos(a));
}

fn phase_backdrop(phase: u32, c: Clock, q: vec2<f32>) -> vec3<f32> {
  var colour = mix(swatch(phase, SKY), swatch(phase, LOW), cover(BAND - q.y));
  colour = mix(colour, swatch(phase, LIGHT), cover(length(q - orbit(c.day)) - SUN));
  let moon = orbit(c.day + 0.5);
  let crescent = cover(length(q - moon) - SUN * 0.8) * (1.0 - cover(length(q - moon - vec2<f32>(26.0, -18.0)) - SUN * 0.7));
  colour = mix(colour, WHITE, crescent);
  return mix(colour, swatch(phase, LAND), cover(FLOOR - q.y));
}

fn backdrop(c: Clock, q: vec2<f32>) -> vec3<f32> {
  let now = phase_backdrop(c.beat, c, q);
  let t = wipe(c);
  if (t <= 0.0) { return now; }
  let reach = mix(-380.0, 1900.0, t);
  return mix(now, phase_backdrop(c.beat + 1u, c, q), cover(dot(q, EDGE) - reach));
}
`;
