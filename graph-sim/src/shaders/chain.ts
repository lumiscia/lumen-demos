import { TERMS } from "../data.js";
import { f32, rgb } from "../lib/wgsl.js";
import { RED, STROKE, WHITE } from "../theme.js";

/**
 * The chain of circles: each circle's ring in its term's colour, the arms joining their centres
 * and the dots on the joints. A workgroup works out the joints once, into shared memory; the
 * last joint is the tip.
 */
export const chainWgsl = /* wgsl */ `
const RING_W: f32 = ${f32(STROKE.ring)};
const ARM_W: f32 = ${f32(STROKE.arm)};
const JOINT: f32 = ${f32(STROKE.joint)};
const ORIGIN: f32 = ${f32(STROKE.origin)};
const MARKER: f32 = ${f32(STROKE.marker)};
const RIM: f32 = ${f32(STROKE.rim)};
const WHITE: vec3<f32> = ${rgb(WHITE)};
const RED: vec3<f32> = ${rgb(RED)};

var<workgroup> joints: array<vec2<f32>, ${TERMS.length + 1}>;

fn share_joints(local: u32, shape: Shape) {
  if (local != 0u) { return; }
  var at = CENTRE;
  joints[0] = at;
  for (var j = 0u; j < TERMS; j++) {
    let z = term(shape, j, shape.angle);
    at += RADIUS * vec2<f32>(z.x, -z.y);
    joints[j + 1u] = at;
  }
}

fn rings(colour: vec3<f32>, shape: Shape, s: vec2<f32>, px: f32) -> vec3<f32> {
  var out = colour;
  for (var j = 0u; j < TERMS; j++) {
    let d = abs(length(s - joints[j]) - RADIUS * shape.r[j]) - 0.5 * RING_W;
    out = mix(out, TERM_COLOUR[j], cover(d, px));
  }
  return out;
}

fn arms(colour: vec3<f32>, s: vec2<f32>, px: f32) -> vec3<f32> {
  var out = colour;
  for (var j = 0u; j < TERMS; j++) {
    out = mix(out, WHITE, cover(segment(s, joints[j], joints[j + 1u]) - 0.5 * ARM_W, px));
  }
  out = mix(out, WHITE, cover(length(s - CENTRE) - ORIGIN, px));
  for (var j = 1u; j < TERMS; j++) {
    out = mix(out, WHITE, cover(length(s - joints[j]) - JOINT, px));
  }
  return out;
}

// A red dot rimmed in white, for the tip and where its height meets the plot's axis.
fn marker(colour: vec3<f32>, s: vec2<f32>, at: vec2<f32>, px: f32) -> vec3<f32> {
  let d = length(s - at);
  return mix(mix(colour, WHITE, cover(d - MARKER - RIM, px)), RED, cover(d - MARKER, px));
}
`;
