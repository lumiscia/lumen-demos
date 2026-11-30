import { f32, vec2 } from "../lib/wgsl.js";
import { FRAMES } from "../theme.js";
import { TIMING } from "../timing.js";

/**
 * When and where the work is. The camera glides down the pipeline at an easing pace, settling on
 * a station every beat and covering one whole pipeline a loop. The work is a pulse from encode
 * to shape, then a hexagon stepping from station to station a little ahead of the camera, then
 * printed frames riding a conveyor into the next encode. Everything is a function of the frame
 * counted from the start of a pipeline, so a station in the pipeline behind keeps what it did and
 * one in the pipeline ahead waits.
 */
export const flowWgsl = /* wgsl */ `
const LOOP: f32 = ${f32(FRAMES)};
const BEAT: f32 = ${f32(TIMING.beat)};
const LAG: f32 = ${f32(TIMING.lag)};
const PULSE: vec2<f32> = ${vec2(...TIMING.pulse)};
const WORK_SPAN: vec2<f32> = ${vec2(...TIMING.work)};
const GLIDE: vec2<f32> = ${vec2(...TIMING.glide)};
const PRINT: f32 = ${f32(TIMING.print)};
const CONVEYOR: f32 = ${f32(TIMING.conveyor)};
const FIRST_PRINT: f32 = f32(RENDER) * BEAT + WORK_SPAN.x;
// Frames a bar of encode's file takes to fill.
const FILL: f32 = 6.0;
// How far a frame is pushed out of render as it shrinks, so it clears the gate once it is small.
const EJECT: f32 = NODE_HALF.x + CARD.x * FRAME_SCALE - CONVEYOR * PRINT;
// Where printed frames slide under the next encoder and stop being drawn.
const ENCODER_EDGE: f32 = PERIOD - NODE_HALF.x;

fn camera_x(f: f32) -> f32 {
  let t = (f - LAG) / BEAT;
  return SPACING * (t - sin(TAU * t) / TAU);
}

// How far station \`s\` is through its job, \`f\` frames into its pipeline. Encode's job is taking
// in the frames the pipeline before printed.
fn progress(s: i32, f: f32) -> f32 {
  if (s == ENCODE) { return smoothstep(encoded(0.0), encoded(LOOKS - 1.0) + FILL, f + LOOP); }
  let at = f32(s) * BEAT;
  return smoothstep(at + WORK_SPAN.x, at + WORK_SPAN.y, f);
}

// The pulse, from encode's file to the corner of the hexagon shape starts drawing at.
fn pulse_x(f: f32) -> f32 {
  return mix(FILE_EDGE, SPACING - HEXAGON, smoothstep(PULSE.x, PULSE.y, f));
}

// The centre of the hexagon, and later its card, from shape to render.
fn work_x(f: f32) -> f32 {
  var x = SPACING;
  for (var s = 1.0; s < f32(RENDER); s += 1.0) {
    x += SPACING * smoothstep(s * BEAT + GLIDE.x, s * BEAT + GLIDE.y, f);
  }
  return x;
}

fn printed(i: f32) -> f32 {
  return FIRST_PRINT + PRINT * i;
}

// Where the \`i\`th printed frame is on the conveyor to the next encoder.
fn frame_x(i: f32, f: f32) -> f32 {
  let t = printed(i);
  return f32(RENDER) * SPACING + EJECT * smoothstep(t, t + PRINT, f) + CONVEYOR * max(f - t, 0.0);
}

// When the \`i\`th printed frame reaches the next encoder and becomes a bar of its file.
fn encoded(i: f32) -> f32 {
  return printed(i) + (SPACING - NODE_HALF.x - EJECT) / CONVEYOR;
}

// How far along its pipeline the work has laid wire.
fn front(f: f32) -> f32 {
  if (f < PULSE.x) { return 0.0; }
  if (f < PULSE.y) { return pulse_x(f); }
  if (f < FIRST_PRINT) { return work_x(f); }
  return min(frame_x(0.0, f), PERIOD);
}
`;
