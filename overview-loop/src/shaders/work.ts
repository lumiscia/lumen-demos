import { rgb } from "../lib/wgsl.js";
import { RED } from "../theme.js";

/**
 * The work as it travels, in pipeline 0's frames. A red pulse leaves encode's file and becomes
 * shape's pen, which draws a hexagon, uncovering it round from its first corner. Rotate turns it,
 * tracing the angle; repeat slides six copies out along their slots; colour's roller paints them
 * onto a card. Render prints the card as a frame in each look, a step further turned each time,
 * and the frames ride the conveyor and slide under the next encoder's edge.
 */
export const workWgsl = /* wgsl */ `
const WORK_RED: vec3<f32> = ${rgb(RED)};

fn work(colour: vec3<f32>, world: vec2<f32>, f: f32, px: f32) -> vec3<f32> {
  if (f < PULSE.x) { return colour; }
  if (f < PULSE.y) { return red_dot(colour, world, vec2<f32>(pulse_x(f), TRACK), PULSE_R, px); }
  var out = colour;
  let q = world - vec2<f32>(work_x(f), TRACK);
  if (f < printed(LOOKS - 1.0) && length(q) < 420.0) { out = piece(out, q, f, px); }
  if (f >= FIRST_PRINT && world.x < ENCODER_EDGE + px) { out = frames(out, world, f, px); }
  return out;
}

fn red_dot(colour: vec3<f32>, p: vec2<f32>, at: vec2<f32>, r: f32, px: f32) -> vec3<f32> {
  if (r <= 0.0) { return colour; }
  return paint(colour, WORK_RED, length(p - at) - r, 5.0, px);
}

// Corner \`k\` of the hexagon shape draws, counted from the one at angle \`a\`.
fn corner(k: f32, a: f32) -> vec2<f32> {
  let t = a + k * PI / 3.0;
  return HEXAGON * vec2<f32>(cos(t), sin(t));
}

// Where shape's pen is when it has drawn \`drawn\` of the hexagon.
fn pen_at(drawn: f32) -> vec2<f32> {
  let along = clamp(drawn, 0.0, 1.0) * 6.0;
  let k = min(floor(along), 5.0);
  return mix(corner(k, PI), corner(k + 1.0, PI), along - k);
}

// The hexagon, from the moment shape draws it until render has printed it, at \`q\` from its centre.
fn piece(colour: vec3<f32>, q: vec2<f32>, f: f32, px: f32) -> vec3<f32> {
  let drawn = progress(SHAPE, f);
  let turned = progress(ROTATE, f);
  let spread = progress(REPEAT, f);
  let painted = progress(COLOUR, f);
  let a = PI + TURN * turned;
  let pen = pen_at(drawn);
  var out = colour;
  if (painted < 1.0) {
    let shapes = paint(out, WORK_RED, copies(q, spread, a), INK_W, px);
    out = mix(out, shapes, uncovered(q, pen, drawn, px));
  }
  if (painted > 0.0) {
    let look = u32(clamp(ceil((f - FIRST_PRINT) / PRINT), 0.0, LOOKS - 1.0));
    let edge = mix(-ROLLER_REACH, ROLLER_REACH, painted);
    out = mix(out, card(out, q, look, 1.0, a + f32(look) * STEP, px), cover(q.x - edge, px));
    if (painted < 1.0) {
      let roller = rounded(q - vec2<f32>(edge, 0.0), vec2<f32>(0.5 * ROLLER_W + 4.0, CARD.y + 18.0), 10.0);
      out = paint(out, LOOK_GROUND[0], roller, 5.0, px);
    }
  }
  out = sweep(out, q, turned, px);
  return red_dot(out, q, pen, PULSE_R * (1.0 - smoothstep(0.92, 1.0, drawn)), px);
}

// How much of the pixel at \`q\` the pen has uncovered: the sector from the first corner round to it.
fn uncovered(q: vec2<f32>, pen: vec2<f32>, drawn: f32, px: f32) -> f32 {
  if (drawn >= 1.0) { return 1.0; }
  let arc = TAU * length(q);
  let along = angle_after(q, PI) / TAU;
  let reach = angle_after(pen, PI) / TAU;
  return cover((along - reach) * arc, px) * cover(-along * arc, px);
}

// Six copies of the hexagon, \`spread\` of the way out along their slots and shrunk as they go.
fn copies(q: vec2<f32>, spread: f32, a: f32) -> f32 {
  let size = mix(HEXAGON, COPY, spread);
  var d = 1e9;
  for (var i = 0.0; i < 6.0; i += 1.0) {
    let t = a + i * PI / 3.0;
    d = min(d, polygon(q - RING * spread * vec2<f32>(cos(t), sin(t)), 6.0, size, a));
  }
  return d;
}

// A card in look \`look\` at scale \`k\`, with its ring of copies turned to \`a\`.
fn card(colour: vec3<f32>, q: vec2<f32>, look: u32, k: f32, a: f32, px: f32) -> vec3<f32> {
  let s = q / k;
  let ps = px / k;
  let ink = INK_W / sqrt(k);
  let body = rounded(s, CARD, 16.0);
  var out = mix(colour, INK, cover(rounded(s - vec2<f32>(12.0), CARD, 16.0), ps));
  out = paint(out, LOOK_GROUND[look], body, ink, ps);
  let shapes = paint(out, LOOK_SHAPES[look], copies(s, 1.0, a), ink, ps);
  return mix(out, shapes, cover(body, ps));
}

// The angle rotate sweeps, as an arc from a tail that catches up with its head as the turn ends.
fn sweep(colour: vec3<f32>, q: vec2<f32>, turned: f32, px: f32) -> vec3<f32> {
  if (turned <= 0.0 || turned >= 1.0) { return colour; }
  let head = PI + TURN * turned;
  let tail = PI + TURN * smoothstep(0.55, 1.0, turned);
  let r = 128.0;
  var d = abs(length(q) - r) - 0.5 * ARC_W;
  if (angle_after(q, tail) > head - tail) {
    let ends = min(length(q - r * vec2<f32>(cos(head), sin(head))), length(q - r * vec2<f32>(cos(tail), sin(tail))));
    d = ends - 0.5 * ARC_W;
  }
  let out = paint(colour, WORK_RED, d, 4.0, px);
  return red_dot(out, q, r * vec2<f32>(cos(head), sin(head)), 13.0, px);
}

// The printed frames, shrinking out of render onto the conveyor and sliding under the encoder.
fn frames(colour: vec3<f32>, world: vec2<f32>, f: f32, px: f32) -> vec3<f32> {
  var out = colour;
  for (var i = 0.0; i < LOOKS; i += 1.0) {
    if (f < printed(i)) { break; }
    let k = mix(1.0, FRAME_SCALE, smoothstep(printed(i), printed(i) + PRINT, f));
    let at = world - vec2<f32>(frame_x(i, f), TRACK);
    if (all(abs(at) < (CARD + 20.0) * k)) {
      out = card(out, at, u32(i), k, PI + TURN + i * STEP, px);
    }
  }
  return mix(colour, out, cover(world.x - ENCODER_EDGE, px));
}
`;
