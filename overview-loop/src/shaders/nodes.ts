/**
 * The nodes along the pipeline. Each is filled with its station's colour under a header in its
 * darker shade, which carries the station's icon and a bar that fills as the job is done, and has
 * a port either side at the height of the track. Its body carries the station's mechanism.
 */
export const nodesWgsl = /* wgsl */ `
fn node(colour: vec3<f32>, world: vec2<f32>, f: f32, px: f32) -> vec3<f32> {
  let j = i32(round(world.x / SPACING));
  let p = world - vec2<f32>(f32(j) * SPACING, NODE_Y);
  if (any(abs(p) > NODE_HALF + 40.0)) { return colour; }
  let s = station_of(j);
  let n = pipeline_of(j);
  let job = progress(s, f - LOOP * n);
  let box = rounded(p, NODE_HALF, 24.0);
  var out = mix(colour, INK, cover(rounded(p - SHADOW, NODE_HALF, 24.0), px));
  out = paint(out, STATION[s], box, OUTLINE, px);
  out = header(out, p, box, s, job, px);
  out = mechanism(out, p - vec2<f32>(0.0, TRACK - NODE_Y), s, n, f, job, px);
  return ports(out, p, s, px);
}

fn header(colour: vec3<f32>, p: vec2<f32>, box: f32, s: i32, job: f32, px: f32) -> vec3<f32> {
  let line = -NODE_HALF.y + HEADER;
  var out = mix(colour, SHADE[s], cover(max(box, p.y - line), px));
  out = mix(out, INK, cover(max(abs(p.y - line) - 0.5 * OUTLINE, box), px));
  let bar = p - vec2<f32>(70.0, line - 0.5 * HEADER);
  out = mix(out, INK, cover(rounded(bar, vec2<f32>(140.0, 9.0), 9.0), px));
  let filled = max(rounded(bar, vec2<f32>(136.0, 5.0), 5.0), bar.x + 136.0 - 272.0 * job);
  out = mix(out, STATION[s], cover(filled, px));
  return icon(out, p - vec2<f32>(-NODE_HALF.x + 52.0, line - 0.5 * HEADER), s, job, px);
}

// The station's mark: encode's bars, shape's hexagon, rotate's gear, repeat's ring of dots,
// colour's swatches and render's play mark.
fn icon(colour: vec3<f32>, p: vec2<f32>, s: i32, job: f32, px: f32) -> vec3<f32> {
  if (s == COLOUR) {
    var out = colour;
    for (var i = 0u; i < 4u; i++) {
      let at = vec2<f32>(f32(i % 2u) - 0.5, f32(i / 2u) - 0.5) * 20.0;
      out = paint(out, LOOK_GROUND[i], rounded(p - at, vec2<f32>(8.0), 2.0), 3.0, px);
    }
    return out;
  }
  var d = 1e9;
  switch s {
    case ENCODE: {
      for (var i = -1.0; i <= 1.0; i += 1.0) {
        d = min(d, rounded(p - vec2<f32>(i * 12.0, 0.0), vec2<f32>(4.0, 16.0), 2.0));
      }
    }
    case SHAPE: { d = polygon(p, 6.0, 20.0, PI); }
    case ROTATE: { d = max(gear(p, 8.0, 15.0, 5.0, job * PI / 4.0), 5.0 - length(p)); }
    case REPEAT: {
      for (var i = 0.0; i < 6.0; i += 1.0) {
        let a = i * PI / 3.0;
        d = min(d, length(p - 15.0 * vec2<f32>(cos(a), sin(a))) - 5.0);
      }
    }
    default: { d = max(-p.x - 10.0, 0.524 * (p.x - 16.0) + 0.852 * abs(p.y)); }
  }
  return paint(colour, STATION[s], d, 3.0, px);
}

fn ports(colour: vec3<f32>, p: vec2<f32>, s: i32, px: f32) -> vec3<f32> {
  let y = TRACK - NODE_Y;
  let d = min(length(p - vec2<f32>(-NODE_HALF.x, y)), length(p - vec2<f32>(NODE_HALF.x, y))) - PORT;
  return paint(colour, STATION[s], d, 5.0, px);
}
`;
