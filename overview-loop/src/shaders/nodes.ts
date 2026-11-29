import { linearWgsl } from "../lib/colour.js";
import { LAYOUT, LOOKS, shade, STATION_COLOURS, STATIONS, STROKE, WORK } from "../theme.js";

const float = (value: number) => value.toFixed(5);
const colours = (list: readonly string[]) =>
  `array<vec3<f32>, ${list.length}>(\n  ${list.map((hex) => linearWgsl(hex as `#${string}`)).join(",\n  ")}\n)`;

/**
 * The pipeline the work runs down: graph paper, a ruler, the nodes and the wires between them.
 * Each node is filled with its station's colour and carries its mechanism in the darker tone of
 * it: encode's file of bars, shape's pen gantry, rotate's turntable and pinion, repeat's slots,
 * colour's roller and inks, and render's film gate. A station in a pipeline behind the work shows
 * its job done, and one ahead shows it waiting. A wire is laid only where the work has been, and
 * beads in the next station's colour run along it.
 */
export const NODES_WGSL = /* wgsl */ `
var<private> STATION: array<vec3<f32>, ${STATIONS.length}> = ${colours(STATIONS.map((s) => STATION_COLOURS[s]))};
var<private> SHADE: array<vec3<f32>, ${STATIONS.length}> = ${colours(STATIONS.map((s) => shade(STATION_COLOURS[s])))};
var<private> GROUND_OF: array<vec3<f32>, ${LOOKS.length}> = ${colours(LOOKS.map(([ground]) => ground))};
var<private> SHAPE_OF: array<vec3<f32>, ${LOOKS.length}> = ${colours(LOOKS.map(([, shape]) => shape))};

const GRID_STEP: f32 = ${float(LAYOUT.grid)};
const RULER_Y: f32 = ${float(LAYOUT.ruler)};
const GRID_W: f32 = ${float(STROKE.grid)};
const OUTLINE: f32 = ${float(STROKE.outline)};
const SHADOW: f32 = ${float(STROKE.shadow)};
const WIRE: f32 = ${float(STROKE.wire)};
const PORT: f32 = ${float(STROKE.port)};
const TICK: f32 = ${float(STROKE.tick)};
const BEAD: f32 = ${float(STROKE.bead)};
const BEAD_GAP: f32 = 160.0;
const BEAD_SPEED: f32 = PERIOD / LOOP;
const INK_W: f32 = ${float(STROKE.ink)};
const CARD: vec2<f32> = vec2<f32>(${float(WORK.card[0] / 2)}, ${float(WORK.card[1] / 2)});
const COPY: f32 = ${float(WORK.copy)};
const RING: f32 = ${float(WORK.ring)};
const TURN: f32 = ${float((WORK.turn * Math.PI) / 180)};
const TABLE: f32 = 140.0;
const ROLLER_REACH: f32 = CARD.x + 34.0;

fn station_of(j: i32) -> i32 {
  return ((j % STATIONS) + STATIONS) % STATIONS;
}

fn pipeline_of(j: i32) -> f32 {
  return floor(f32(j) / f32(STATIONS));
}

// The corner of the hexagon shape starts and ends at, and where its pen is \`p\` of the way round.
fn corner(k: f32, a: f32) -> vec2<f32> {
  let t = a + k * PI / 3.0;
  return HEXAGON * vec2<f32>(cos(t), sin(t));
}

fn pen_at(p: f32) -> vec2<f32> {
  let along = clamp(p, 0.0, 1.0) * 6.0;
  let k = min(floor(along), 5.0);
  return mix(corner(k, PI), corner(k + 1.0, PI), along - k);
}

fn grid(world: vec2<f32>, px: f32) -> f32 {
  let d = abs(fract(world / GRID_STEP + 0.5) - 0.5) * GRID_STEP;
  return cover(min(d.x, d.y) - 0.5 * GRID_W, px);
}

// A rule under the nodes with a tick every grid square and a diamond in each station's colour.
fn ruler(colour: vec3<f32>, c: Clock, wipe: f32, world: vec2<f32>, px: f32) -> vec3<f32> {
  let y = world.y - RULER_Y;
  if (abs(y) > 40.0) { return colour; }
  var out = mix(colour, tone(c, wipe, RULER), cover(abs(y) - 0.5 * TICK, px));
  let minor = (fract(world.x / GRID_STEP + 0.5) - 0.5) * GRID_STEP;
  out = mix(out, tone(c, wipe, RULER), cover(max(abs(minor) - 0.5 * TICK, abs(y + 9.0) - 9.0), px));
  let j = i32(round(world.x / SPACING));
  let at = vec2<f32>(world.x - f32(j) * SPACING, y + 24.0);
  let diamond = (abs(at.x) + abs(at.y)) * 0.7071 - 13.0;
  return paint(out, STATION[station_of(j)], diamond, 4.0, px);
}

// The wire out of node \`j\`, as far as the work has laid it.
fn wire(colour: vec3<f32>, world: vec2<f32>, j: i32, f: f32, px: f32) -> vec3<f32> {
  let n = pipeline_of(j);
  let reach = front(f - LOOP * n) + PERIOD * n;
  let a = vec2<f32>(f32(j) * SPACING + NODE_HALF.x, TRACK);
  let end = vec2<f32>(min(f32(j + 1) * SPACING - NODE_HALF.x, reach), TRACK);
  if (end.x <= a.x) { return colour; }
  let d = segment(world, a, end) - 0.5 * WIRE;
  var out = paint(colour, STATION[station_of(j)], d, 4.0, px);
  let along = world.x - a.x - BEAD_SPEED * f;
  let bead = vec2<f32>((fract(along / BEAD_GAP) - 0.5) * BEAD_GAP, world.y - TRACK);
  let inside = max(world.x - end.x, a.x - world.x);
  return paint(out, STATION[station_of(j + 1)], max(length(bead) - BEAD, inside - BEAD), 4.0, px);
}

fn port(colour: vec3<f32>, p: vec2<f32>, s: i32, px: f32) -> vec3<f32> {
  let y = TRACK - CENTRE_Y;
  let d = min(length(p - vec2<f32>(-NODE_HALF.x, y)), length(p - vec2<f32>(NODE_HALF.x, y))) - PORT;
  return paint(colour, STATION[s], d, 5.0, px);
}

fn icon(colour: vec3<f32>, p: vec2<f32>, s: i32, job: f32, px: f32) -> vec3<f32> {
  let tint = STATION[s];
  var d = 1e9;
  switch s {
    case 0: {
      for (var i = -1.0; i <= 1.0; i += 1.0) { d = min(d, rounded(p - vec2<f32>(i * 12.0, 0.0), vec2<f32>(4.0, 16.0), 2.0)); }
    }
    case 1: { d = polygon(p, 6.0, 20.0, PI); }
    case 2: { d = max(gear(p, 8.0, 15.0, 5.0, job * PI / 4.0), -(length(p) - 5.0)); }
    case 3: {
      for (var i = 0.0; i < 6.0; i += 1.0) {
        let a = i * PI / 3.0;
        d = min(d, length(p - 15.0 * vec2<f32>(cos(a), sin(a))) - 5.0);
      }
    }
    case 4: {
      var out = colour;
      for (var i = 0u; i < 4u; i++) {
        let at = vec2<f32>(f32(i % 2u) - 0.5, f32(i / 2u) - 0.5) * 20.0;
        out = paint(out, GROUND_OF[i], rounded(p - at, vec2<f32>(8.0), 2.0), 3.0, px);
      }
      return out;
    }
    default: { d = max(-p.x - 10.0, 0.524 * (p.x - 16.0) + 0.852 * abs(p.y)); }
  }
  return paint(colour, tint, d, 3.0, px);
}

// What each node carries in its body, centred on the track, its job \`job\` of the way done.
fn mechanism(colour: vec3<f32>, b: vec2<f32>, s: i32, n: f32, f: f32, job: f32, px: f32) -> vec3<f32> {
  let dark = SHADE[s];
  var out = colour;
  switch s {
    case 0: {
      out = paint(out, dark, rounded(b, vec2<f32>(FILE_EDGE, 128.0), 14.0), INK_W, px);
      for (var i = 0.0; i < 6.0; i += 1.0) {
        let at = b - vec2<f32>((i - 2.5) * 32.0, 0.0);
        let slot = rounded(at, vec2<f32>(12.0, 92.0), 5.0);
        let filled = smoothstep(encoded(i), encoded(i) + 6.0, f - LOOP * (n - 1.0));
        out = paint(out, dark, slot, 4.0, px);
        let bar = max(slot, at.y - mix(-92.0, 92.0, filled));
        out = mix(out, GROUND_OF[u32(i)], cover(bar, px));
      }
    }
    case 1: {
      let pen = pen_at(job);
      let rail = min(abs(b.y - pen.y), abs(b.x - pen.x)) - 7.0;
      let inside = rounded(b, vec2<f32>(NODE_HALF.x - 18.0, 140.0), 8.0);
      out = mix(out, dark, cover(max(rail, inside), px));
      out = paint(out, dark, rounded(b - pen, vec2<f32>(17.0), 5.0), 4.0, px);
    }
    case 2: {
      let a = TURN * job;
      out = paint(out, dark, gear(b, 36.0, TABLE, 9.0, -a), INK_W, px);
      let pinion = b - vec2<f32>(TABLE * 4.0 / 3.0, 0.0);
      out = paint(out, dark, gear(pinion, 12.0, TABLE / 3.0, 9.0, 3.0 * a + PI / 12.0), INK_W, px);
      out = mix(out, INK, cover(length(pinion) - 8.0, px));
    }
    case 3: {
      var d = 1e9;
      for (var i = 0.0; i < 6.0; i += 1.0) {
        let t = PI + TURN + i * PI / 3.0;
        d = min(d, segment(b, 26.0 * vec2<f32>(cos(t), sin(t)), (RING + 34.0) * vec2<f32>(cos(t), sin(t))) - 12.0);
      }
      out = paint(out, dark, d, 4.0, px);
    }
    case 4: {
      let x = mix(-ROLLER_REACH, ROLLER_REACH, job);
      out = mix(out, dark, cover(max(abs(b.y + 132.0) - 6.0, abs(b.x) - NODE_HALF.x + 18.0), px));
      for (var i = 0.0; i < 6.0; i += 1.0) {
        out = paint(out, GROUND_OF[u32(i)], rounded(b - vec2<f32>((i - 2.5) * 46.0, 136.0), vec2<f32>(15.0), 4.0), 4.0, px);
      }
      out = paint(out, dark, rounded(b - vec2<f32>(x, -132.0), vec2<f32>(20.0, 12.0), 4.0), 4.0, px);
    }
    default: {
      let gate = max(rounded(b, CARD + 26.0, 22.0), -rounded(b, CARD + 6.0, 16.0));
      out = paint(out, dark, gate, INK_W, px);
      let hole = vec2<f32>((fract(b.x / 48.0 + 0.5) - 0.5) * 48.0, abs(b.y) - CARD.y - 16.0);
      out = mix(out, STATION[s], cover(max(rounded(hole, vec2<f32>(9.0, 5.0), 3.0), abs(b.x) - CARD.x), px));
    }
  }
  return out;
}

// How far a node's job is done, for a station in pipeline \`n\`.
fn job_of(s: i32, n: f32, f: f32) -> f32 {
  let local = f - LOOP * n;
  if (s == 0) { return smoothstep(encoded(0.0), encoded(5.0) + 6.0, local + LOOP); }
  return work(f32(s), local);
}

fn node(colour: vec3<f32>, world: vec2<f32>, j: i32, f: f32, px: f32) -> vec3<f32> {
  let p = world - vec2<f32>(f32(j) * SPACING, CENTRE_Y);
  if (abs(p.x) > NODE_HALF.x + 40.0 || abs(p.y) > NODE_HALF.y + 40.0) { return colour; }
  let s = station_of(j);
  let n = pipeline_of(j);
  let job = job_of(s, n, f);
  let box = rounded(p, NODE_HALF, 24.0);
  var out = mix(colour, INK, cover(rounded(p - SHADOW, NODE_HALF, 24.0), px));
  out = paint(out, STATION[s], box, OUTLINE, px);
  let line = -NODE_HALF.y + HEADER;
  out = mix(out, SHADE[s], cover(max(box, p.y - line), px));
  out = mix(out, INK, cover(max(abs(p.y - line) - 0.5 * OUTLINE, box), px));
  let bar = p - vec2<f32>(70.0, line - 0.5 * HEADER);
  out = paint(out, INK, rounded(bar, vec2<f32>(140.0, 9.0), 9.0), 0.0, px);
  out = mix(out, STATION[s], cover(max(rounded(bar, vec2<f32>(136.0, 5.0), 5.0), bar.x + 136.0 - 272.0 * job), px));
  out = icon(out, p - vec2<f32>(-NODE_HALF.x + 52.0, line - 0.5 * HEADER), s, job, px);
  out = mechanism(out, p - vec2<f32>(0.0, TRACK - CENTRE_Y), s, n, f, job, px);
  return port(out, p, s, px);
}
`;
