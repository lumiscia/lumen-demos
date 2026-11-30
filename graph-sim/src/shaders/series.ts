import { PHASE_OFFSETS, RADII, TERMS } from "../data.js";
import { FLOWER } from "../layout.js";
import { f32, rgb, table, vec2 } from "../lib/wgsl.js";
import { MORPH, TRACES } from "../timing.js";

/**
 * The Fourier series behind the picture: a chain of circles, each turning at its own whole
 * multiple of the fundamental, whose tip draws the flower. A frame's flower morphs from its
 * phase's into the next one's by scaling every circle from one flower's radius to the other's.
 */
export const seriesWgsl = /* wgsl */ `
const TERMS: u32 = ${TERMS.length}u;
const TRACES: f32 = ${f32(TRACES)};
const MORPH: f32 = ${f32(MORPH)};
const CENTRE: vec2<f32> = ${vec2(FLOWER.centre)};
const RADIUS: f32 = ${f32(FLOWER.radius)};

${table(
  "FREQ",
  "f32",
  TERMS.map((term) => f32(term.freq)),
)}
${table("OFFSET", "f32", PHASE_OFFSETS.map(f32))}
${table("RADII", "f32", RADII.map(f32))}
${table(
  "TERM_COLOUR",
  "vec3<f32>",
  TERMS.map((term) => rgb(term.colour)),
)}

// The circles' radii at a frame, and how far round the fundamental has turned.
struct Shape { r: array<f32, ${TERMS.length}>, angle: f32 }

fn shape_at(frame: f32) -> Shape {
  let day = day_at(frame);
  let w = change(day, MORPH);
  var shape: Shape;
  for (var j = 0u; j < TERMS; j++) {
    shape.r[j] = mix(RADII[day.now * TERMS + j], RADII[day.next * TERMS + j], w);
  }
  shape.angle = TAU * TRACES * day.frame / DAY;
  return shape;
}

// Term \`j\` at \`angle\`, as a complex number in units of the flower's radius.
fn term(shape: Shape, j: u32, angle: f32) -> vec2<f32> {
  let a = FREQ[j] * angle + OFFSET[j];
  return shape.r[j] * vec2<f32>(cos(a), sin(a));
}

// Where the tip is at \`angle\`, in output pixels: up is the series' positive imaginary part.
fn tip_at(shape: Shape, angle: f32) -> vec2<f32> {
  var z = vec2<f32>(0.0);
  for (var j = 0u; j < TERMS; j++) { z += term(shape, j, angle); }
  return CENTRE + RADIUS * vec2<f32>(z.x, -z.y);
}
`;
