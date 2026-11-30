import { f32, vec2 } from "../lib/wgsl.js";
import { CHART, SKY, WIPE_NORMAL, WIPE_SPAN } from "../layout.js";

/**
 * The flat backdrop: the sky, its lower band and the ground the bars stand on, with the sun and a
 * crescent moon on one orbit. The next phase's backdrop sweeps in over the current one behind a
 * hard, leaning edge.
 */
export const backdropWgsl = /* wgsl */ `
const GROUND: f32 = ${f32(CHART.base - CHART.ground)};
const BAND: f32 = ${f32(CHART.base - CHART.ground - CHART.band)};
const ORBIT_CENTRE: vec2<f32> = ${vec2(SKY.centre)};
const ORBIT_RADII: vec2<f32> = ${vec2(SKY.radii)};
const SUN: f32 = ${f32(SKY.sun)};
const MOON: f32 = ${f32(SKY.sun * SKY.moon)};
const BITE: f32 = ${f32(SKY.sun * SKY.bite)};
const BITE_OFFSET: vec2<f32> = ${vec2(SKY.offset)};
const WIPE_NORMAL: vec2<f32> = ${vec2(WIPE_NORMAL)};
const WIPE_SPAN: vec2<f32> = ${vec2(WIPE_SPAN)};

fn orbit(t: f32) -> vec2<f32> {
  let a = -TAU * t;
  return ORBIT_CENTRE + ORBIT_RADII * vec2<f32>(sin(a), -cos(a));
}

fn phase_backdrop(phase: u32, day: Day, q: vec2<f32>, px: f32) -> vec3<f32> {
  var colour = mix(swatch(phase, SKY), swatch(phase, LOW), cover(BAND - q.y, px));
  colour = mix(colour, swatch(phase, LIGHT), cover(length(q - orbit(day.t)) - SUN, px));
  let moon = q - orbit(day.t + 0.5);
  let crescent = max(length(moon) - MOON, BITE - length(moon - BITE_OFFSET));
  colour = mix(colour, WHITE, cover(crescent, px));
  return mix(colour, swatch(phase, LAND), cover(GROUND - q.y, px));
}

fn backdrop(day: Day, q: vec2<f32>, px: f32) -> vec3<f32> {
  let now = phase_backdrop(day.beat, day, q, px);
  let t = wipe(day);
  if (t <= 0.0) { return now; }
  let edge = mix(WIPE_SPAN.x, WIPE_SPAN.y, t);
  return mix(now, phase_backdrop(day.beat + 1u, day, q, px), cover(dot(q, WIPE_NORMAL) - edge, px));
}
`;
