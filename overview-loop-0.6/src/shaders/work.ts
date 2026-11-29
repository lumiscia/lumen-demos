import { linearWgsl } from "../lib/colour.js";
import { RED, STROKE, WORK } from "../theme.js";

const float = (value: number) => value.toFixed(5);

/**
 * The work as it travels. A red pulse leaves encode's file and becomes shape's pen, which draws a
 * hexagon and fills the sector behind it as it goes. Rotate turns it, tracing the angle; repeat slides six copies
 * out along their slots; colour's roller paints them onto a card. Render prints the card as six
 * frames, a new look each, that ride the conveyor and slide under the next encoder's edge.
 */
export const WORK_WGSL = /* wgsl */ `
const WORK_RED: vec3<f32> = ${linearWgsl(RED)};
const PULSE_R: f32 = ${float(STROKE.pulse)};
const ARC_W: f32 = ${float(STROKE.arc)};
const ROLLER_W: f32 = ${float(STROKE.roller)};
const FRAME_SCALE: f32 = ${float(WORK.frame)};
const STEP: f32 = ${float((WORK.step * Math.PI) / 180)};
const LOOKS: f32 = 6.0;

fn dot_at(colour: vec3<f32>, p: vec2<f32>, at: vec2<f32>, r: f32, px: f32) -> vec3<f32> {
  if (r <= 0.0) { return colour; }
  return paint(colour, WORK_RED, length(p - at) - r, 5.0, px);
}

// Six copies of the hexagon, \`spread\` of the way out along their slots.
fn copies(q: vec2<f32>, spread: f32, a: f32, ink: f32) -> f32 {
  let size = mix(HEXAGON, COPY, spread);
  var d = 1e9;
  for (var i = 0.0; i < 6.0; i += 1.0) {
    let t = a + i * PI / 3.0;
    d = min(d, polygon(q - RING * spread * vec2<f32>(cos(t), sin(t)), 6.0, size, a));
  }
  return d;
}

// A painted card in look \`look\`, at scale \`k\`, its ring turned to \`a\`.
fn card(colour: vec3<f32>, q: vec2<f32>, look: u32, k: f32, a: f32, px: f32) -> vec3<f32> {
  let s = q / k;
  let ps = px / k;
  let ink = INK_W / sqrt(k);
  let body = rounded(s, CARD, 16.0);
  var out = mix(colour, INK, cover(rounded(s - vec2<f32>(12.0), CARD, 16.0), ps));
  out = paint(out, GROUND_OF[look], body, ink, ps);
  let shapes = paint(out, SHAPE_OF[look], copies(s, 1.0, a, ink), ink, ps);
  return mix(out, shapes, cover(body, ps));
}

// The angle swept by rotate, from a tail that catches up with its head as the turn ends.
fn sweep(colour: vec3<f32>, q: vec2<f32>, turned: f32, px: f32) -> vec3<f32> {
  if (turned <= 0.0 || turned >= 1.0) { return colour; }
  let head = PI + TURN * turned;
  let tail = PI + TURN * smoothstep(0.55, 1.0, turned);
  let r = 128.0;
  let rel = atan2(q.y, q.x) - tail;
  let along = rel - TAU * floor(rel / TAU);
  var d = abs(length(q) - r) - 0.5 * ARC_W;
  if (along > head - tail) {
    let a = r * vec2<f32>(cos(head), sin(head));
    let b = r * vec2<f32>(cos(tail), sin(tail));
    d = min(length(q - a), length(q - b)) - 0.5 * ARC_W;
  }
  var out = paint(colour, WORK_RED, d, 4.0, px);
  return dot_at(out, q, r * vec2<f32>(cos(head), sin(head)), 13.0, px);
}

fn work_layer(colour: vec3<f32>, world: vec2<f32>, f: f32, px: f32) -> vec3<f32> {
  var out = colour;
  let cut = PERIOD - NODE_HALF.x;
  if (f >= PULSE.x && f < PULSE.y) {
    return dot_at(out, world, vec2<f32>(pulse_x(f), TRACK), PULSE_R, px);
  }
  if (f < PULSE.y) { return out; }

  let centre = vec2<f32>(work_x(f), TRACK);
  let q = world - centre;
  let drawn = work(1.0, f);
  let turned = work(2.0, f);
  let spread = work(3.0, f);
  let painted = work(4.0, f);
  let a = PI + TURN * turned;
  let first = printed(0.0);

  if (f < printed(5.0) && length(q) < 420.0) {
    let rel = atan2(q.y, q.x) - PI;
    let along = (rel - TAU * floor(rel / TAU)) / TAU;
    let pen = pen_at(drawn);
    let prel = atan2(pen.y, pen.x) - PI;
    let reach = (prel - TAU * floor(prel / TAU)) / TAU;
    let r = length(q);
    var shown = 1.0;
    if (drawn < 1.0) { shown = cover((along - reach) * TAU * r, px) * cover(-along * TAU * r, px); }
    if (painted < 1.0) {
      out = mix(out, paint(out, WORK_RED, copies(q, spread, a, INK_W), INK_W, px), shown);
    }
    if (painted > 0.0) {
      let look = u32(clamp(ceil((f - first) / PRINT), 0.0, LOOKS - 1.0));
      let on_card = card(out, q, look, 1.0, a + f32(look) * STEP, px);
      let edge = mix(-ROLLER_REACH, ROLLER_REACH, painted);
      out = mix(out, on_card, cover(q.x - edge, px));
      if (painted < 1.0) {
        let roller = rounded(q - vec2<f32>(edge, 0.0), vec2<f32>(0.5 * ROLLER_W + 4.0, CARD.y + 18.0), 10.0);
        out = paint(out, GROUND_OF[0], roller, 5.0, px);
      }
    }
    out = sweep(out, q, turned, px);
    out = dot_at(out, q, pen, PULSE_R * (1.0 - smoothstep(0.92, 1.0, drawn)), px);
  }

  if (f >= first && world.x < cut + px) {
    var framed = out;
    for (var i = 0.0; i < LOOKS; i += 1.0) {
      if (f < printed(i)) { break; }
      let k = mix(1.0, FRAME_SCALE, smoothstep(printed(i), printed(i) + PRINT, f));
      let at = world - vec2<f32>(frame_x(i, f), TRACK);
      if (abs(at.x) < (CARD.x + 20.0) * k && abs(at.y) < (CARD.y + 20.0) * k) {
        framed = card(framed, at, u32(i), k, a + i * STEP, px);
      }
    }
    out = mix(out, framed, cover(world.x - cut, px));
  }
  return out;
}
`;
