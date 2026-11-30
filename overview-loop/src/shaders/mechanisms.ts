/**
 * What each node carries in its body, drawn in its station's shade and centred on the track:
 * encode's file of bars, shape's pen gantry, rotate's turntable and pinion, repeat's slots,
 * colour's roller and inks, and render's film gate. \`job\` is how far the station's job is done.
 */
export const mechanismsWgsl = /* wgsl */ `
fn mechanism(colour: vec3<f32>, b: vec2<f32>, s: i32, n: f32, f: f32, job: f32, px: f32) -> vec3<f32> {
  let dark = SHADE[s];
  var out = colour;
  switch s {
    case ENCODE: { out = file(out, b, dark, f - LOOP * (n - 1.0), px); }
    case SHAPE: { out = gantry(out, b, dark, job, px); }
    case ROTATE: { out = turntable(out, b, dark, job, px); }
    case REPEAT: { out = slots(out, b, dark, px); }
    case COLOUR: { out = inks(out, b, dark, job, px); }
    default: { out = gate(out, b, dark, px); }
  }
  return out;
}

// A slot for each printed frame, filling with its ground as it arrives; \`f\` counts from the start
// of the pipeline that printed them.
fn file(colour: vec3<f32>, b: vec2<f32>, dark: vec3<f32>, f: f32, px: f32) -> vec3<f32> {
  var out = paint(colour, dark, rounded(b, vec2<f32>(FILE_EDGE, 128.0), 14.0), INK_W, px);
  for (var i = 0.0; i < LOOKS; i += 1.0) {
    let at = b - vec2<f32>((i - 0.5 * (LOOKS - 1.0)) * 32.0, 0.0);
    let slot = rounded(at, vec2<f32>(12.0, 92.0), 5.0);
    let filled = smoothstep(encoded(i), encoded(i) + FILL, f);
    out = paint(out, dark, slot, 4.0, px);
    out = mix(out, LOOK_GROUND[u32(i)], cover(max(slot, at.y - mix(-92.0, 92.0, filled)), px));
  }
  return out;
}

// Rails crossing at the pen, which runs round the hexagon as shape draws it.
fn gantry(colour: vec3<f32>, b: vec2<f32>, dark: vec3<f32>, job: f32, px: f32) -> vec3<f32> {
  let pen = pen_at(job);
  let rails = min(abs(b.y - pen.y), abs(b.x - pen.x)) - 7.0;
  let inside = rounded(b, vec2<f32>(NODE_HALF.x - 18.0, 140.0), 8.0);
  let out = mix(colour, dark, cover(max(rails, inside), px));
  return paint(out, dark, rounded(b - pen, vec2<f32>(17.0), 5.0), 4.0, px);
}

// A geared table under the hexagon, driven by a pinion turning three times as fast.
fn turntable(colour: vec3<f32>, b: vec2<f32>, dark: vec3<f32>, job: f32, px: f32) -> vec3<f32> {
  let a = TURN * job;
  var out = paint(colour, dark, gear(b, 36.0, TABLE, 9.0, -a), INK_W, px);
  let pinion = b - vec2<f32>(TABLE * 4.0 / 3.0, 0.0);
  out = paint(out, dark, gear(pinion, 12.0, TABLE / 3.0, 9.0, 3.0 * a + PI / 12.0), INK_W, px);
  return mix(out, INK, cover(length(pinion) - 8.0, px));
}

// Six slots the copies slide out along, at the angle rotate left the hexagon.
fn slots(colour: vec3<f32>, b: vec2<f32>, dark: vec3<f32>, px: f32) -> vec3<f32> {
  var d = 1e9;
  for (var i = 0.0; i < 6.0; i += 1.0) {
    let t = PI + TURN + i * PI / 3.0;
    let dir = vec2<f32>(cos(t), sin(t));
    d = min(d, segment(b, 26.0 * dir, (RING + 34.0) * dir) - 12.0);
  }
  return paint(colour, dark, d, 4.0, px);
}

// The roller's carriage running along its rail above the card, and a pot of each look's ink below.
fn inks(colour: vec3<f32>, b: vec2<f32>, dark: vec3<f32>, job: f32, px: f32) -> vec3<f32> {
  var out = mix(colour, dark, cover(max(abs(b.y + 132.0) - 6.0, abs(b.x) - NODE_HALF.x + 18.0), px));
  for (var i = 0.0; i < LOOKS; i += 1.0) {
    let pot = rounded(b - vec2<f32>((i - 0.5 * (LOOKS - 1.0)) * 46.0, 136.0), vec2<f32>(15.0), 4.0);
    out = paint(out, LOOK_GROUND[u32(i)], pot, 4.0, px);
  }
  let x = mix(-ROLLER_REACH, ROLLER_REACH, job);
  return paint(out, dark, rounded(b - vec2<f32>(x, -132.0), vec2<f32>(20.0, 12.0), 4.0), 4.0, px);
}

// A film gate round the card, with sprocket holes above and below.
fn gate(colour: vec3<f32>, b: vec2<f32>, dark: vec3<f32>, px: f32) -> vec3<f32> {
  let frame = max(rounded(b, CARD + 26.0, 22.0), -rounded(b, CARD + 6.0, 16.0));
  let out = paint(colour, dark, frame, INK_W, px);
  let hole = vec2<f32>((fract(b.x / 48.0 + 0.5) - 0.5) * 48.0, abs(b.y) - CARD.y - 16.0);
  let holes = max(rounded(hole, vec2<f32>(9.0, 5.0), 3.0), abs(b.x) - CARD.x);
  return mix(out, STATION[RENDER], cover(holes, px));
}
`;
