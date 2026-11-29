import { PHASE_OFFSETS, RADII, SLOTS } from "../data.js";
import { linearWgsl } from "../lib/colour.js";
import { LAYOUT, MORPH, TRACES } from "../theme.js";

const float = (value: number) => value.toFixed(5);
const list = (values: readonly number[]) => values.map(float).join(", ");

/**
 * The Fourier series behind the picture: a chain of circles, each turning at its own whole
 * multiple of the fundamental, whose tip draws the flower. A frame's flower morphs from its
 * phase's into the next one's by scaling every circle from one flower's radius to the other's.
 */
export const SERIES_WGSL = /* wgsl */ `
const SLOTS: u32 = ${SLOTS.length}u;
const TRACES: f32 = ${float(TRACES)};
const MORPH: f32 = ${float(MORPH)};
const CENTRE: vec2<f32> = vec2<f32>(${float(LAYOUT.centre[0])}, ${float(LAYOUT.centre[1])});
const RADIUS: f32 = ${float(LAYOUT.radius)};
var<private> FREQ: array<f32, ${SLOTS.length}> = array<f32, ${SLOTS.length}>(${list(SLOTS.map((s) => s.freq))});
var<private> OFFSET: array<f32, ${SLOTS.length}> = array<f32, ${SLOTS.length}>(${list(PHASE_OFFSETS)});
var<private> RADII: array<f32, ${RADII.length}> = array<f32, ${RADII.length}>(${list(RADII)});
var<private> PLOTTED: array<f32, ${SLOTS.length}> = array<f32, ${SLOTS.length}>(${list(SLOTS.map((s) => (s.plotted ? 1 : 0)))});
var<private> COLOUR: array<vec3<f32>, ${SLOTS.length}> = array<vec3<f32>, ${SLOTS.length}>(
  ${SLOTS.map((s) => linearWgsl(s.colour)).join(",\n  ")}
);

// The circles' radii at a frame, and how far round the fundamental has turned.
struct Shape { r: array<f32, ${SLOTS.length}>, angle: f32 }

fn shape_at(frame: f32) -> Shape {
  let c = clock_at(frame);
  let w = change(c, MORPH);
  var shape: Shape;
  for (var j = 0u; j < SLOTS; j++) {
    shape.r[j] = mix(RADII[c.now * SLOTS + j], RADII[c.next * SLOTS + j], w);
  }
  shape.angle = TAU * TRACES * c.frame / FRAMES;
  return shape;
}

fn term(shape: Shape, j: u32, angle: f32) -> vec2<f32> {
  let a = FREQ[j] * angle + OFFSET[j];
  return shape.r[j] * vec2<f32>(cos(a), sin(a));
}

// Where the flower is at \`angle\`, in output pixels: up is the series' positive imaginary part.
fn flower(shape: Shape, angle: f32) -> vec2<f32> {
  var z = vec2<f32>(0.0);
  for (var j = 0u; j < SLOTS; j++) { z += term(shape, j, angle); }
  return CENTRE + RADIUS * vec2<f32>(z.x, -z.y);
}
`;
