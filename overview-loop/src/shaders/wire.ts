/**
 * The wire out of each node, in its station's colour, laid only as far as the work has been.
 * Beads in the next station's colour run along it at the camera's average pace, so they come
 * round to where they started as the loop does.
 */
export const wireWgsl = /* wgsl */ `
const BEAD_SPEED: f32 = PERIOD / LOOP;

fn wire(colour: vec3<f32>, world: vec2<f32>, f: f32, px: f32) -> vec3<f32> {
  let j = i32(floor(world.x / SPACING));
  let n = pipeline_of(j);
  let start = f32(j) * SPACING + NODE_HALF.x;
  let end = min(f32(j + 1) * SPACING - NODE_HALF.x, PERIOD * n + front(f - LOOP * n));
  if (end <= start) { return colour; }
  let line = segment(world, vec2<f32>(start, TRACK), vec2<f32>(end, TRACK)) - 0.5 * WIRE;
  let wired = paint(colour, STATION[station_of(j)], line, 4.0, px);
  let along = world.x - start - BEAD_SPEED * f;
  let bead = vec2<f32>((fract(along / BEAD_GAP) - 0.5) * BEAD_GAP, world.y - TRACK);
  let outside = max(world.x - end, start - world.x);
  return paint(wired, STATION[station_of(j + 1)], max(length(bead), outside) - BEAD, 4.0, px);
}
`;
