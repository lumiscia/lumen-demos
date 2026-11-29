import { FRAMES, LAYOUT, PERIOD, STATIONS, TIMING, WORK } from "../theme.js";

const float = (value: number) => value.toFixed(5);

/**
 * When and where the work is. The camera glides down the pipeline at an easing pace, settling on
 * a station every beat and covering one whole pipeline a loop. The work is a pulse from encode
 * to shape, then a hexagon and its copies stepping from station to station a little ahead of the
 * camera, then frames riding a conveyor into the next encode. Everything here is a function of
 * the frame alone, so a station behind the work keeps what it did and one ahead waits.
 */
export const FLOW = /* wgsl */ `
const LOOP: f32 = ${float(FRAMES)};
const BEAT: f32 = ${float(TIMING.beat)};
const STATIONS: i32 = ${STATIONS.length};
const SPACING: f32 = ${float(LAYOUT.spacing)};
const PERIOD: f32 = ${float(PERIOD)};
const NODE_HALF: vec2<f32> = vec2<f32>(${float(LAYOUT.node[0] / 2)}, ${float(LAYOUT.node[1] / 2)});
const HEADER: f32 = ${float(LAYOUT.header)};
const CENTRE_Y: f32 = ${float(LAYOUT.nodeY)};
const LOOK_Y: f32 = ${float(LAYOUT.look)};
const LAG: f32 = ${float(TIMING.lag)};
const ZOOM: f32 = ${float(LAYOUT.zoom)};
const TRACK: f32 = ${float(LAYOUT.track)};
const PULSE: vec2<f32> = vec2<f32>(${float(TIMING.pulse[0])}, ${float(TIMING.pulse[1])});
const WORK_SPAN: vec2<f32> = vec2<f32>(${float(TIMING.work[0])}, ${float(TIMING.work[1])});
const GLIDE: vec2<f32> = vec2<f32>(${float(TIMING.glide[0])}, ${float(TIMING.glide[1])});
const PRINT: f32 = ${float(TIMING.print)};
const CONVEYOR: f32 = ${float(TIMING.conveyor)};
const FIRST_PRINT: f32 = ${float(5 * TIMING.beat + TIMING.work[0])};
const HEXAGON: f32 = ${float(WORK.hexagon)};
const FILE_EDGE: f32 = 115.0;
// How far a frame is pushed out of render as it shrinks, so it clears the gate by the time it is small.
const EJECT: f32 = ${float(LAYOUT.node[0] / 2 + (WORK.card[0] / 2) * WORK.frame - TIMING.conveyor * TIMING.print)};

fn loop_frame() -> f32 {
  return f32(lumen.frame % u32(LOOP));
}

fn camera_x(f: f32) -> f32 {
  let t = f - LAG;
  return SPACING * (t / BEAT - sin(TAU * t / BEAT) / TAU);
}

// How far station \`s\` of this pipeline is through its job.
fn work(s: f32, f: f32) -> f32 {
  return smoothstep(s * BEAT + WORK_SPAN.x, s * BEAT + WORK_SPAN.y, f);
}

// The centre of the hexagon, its copies and the card, once shape has drawn it.
fn work_x(f: f32) -> f32 {
  var x = SPACING;
  for (var s = 1.0; s < 5.0; s += 1.0) {
    x += SPACING * smoothstep(s * BEAT + GLIDE.x, s * BEAT + GLIDE.y, f);
  }
  return x;
}

// The pulse from encode's file to the corner of the hexagon that shape starts drawing at.
fn pulse_x(f: f32) -> f32 {
  return mix(FILE_EDGE, SPACING - HEXAGON, smoothstep(PULSE.x, PULSE.y, f));
}

fn printed(i: f32) -> f32 {
  return FIRST_PRINT + PRINT * i;
}

// Where the frame printed \`i\`th is on the conveyor to the encoder.
fn frame_x(i: f32, f: f32) -> f32 {
  let t = printed(i);
  return 5.0 * SPACING + EJECT * smoothstep(t, t + PRINT, f) + CONVEYOR * max(f - t, 0.0);
}

// When the frame printed \`i\`th slides under the encoder's edge and becomes a bar of the file.
fn encoded(i: f32) -> f32 {
  return printed(i) + (SPACING - NODE_HALF.x - EJECT) / CONVEYOR;
}

// How far along the pipeline the work has laid its wire.
fn front(f: f32) -> f32 {
  if (f < PULSE.x) { return 0.0; }
  if (f < PULSE.y) { return pulse_x(f); }
  if (f < FIRST_PRINT) { return work_x(f); }
  return min(frame_x(0.0, f), PERIOD);
}
`;
