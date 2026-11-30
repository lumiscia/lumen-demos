/**
 * The graph paper the pipeline lies on, in the day's colours, with a ruler under the nodes that
 * has a tick every square and a diamond in each station's colour.
 */
export const paperWgsl = /* wgsl */ `
fn paper(day: Day, world: vec2<f32>, px: f32) -> vec3<f32> {
  let line = abs(fract(world / GRID_STEP + 0.5) - 0.5) * GRID_STEP;
  let grid = cover(min(line.x, line.y) - 0.5 * GRID_W, px);
  return ruler(mix(tone(day, GROUND), tone(day, GRID), grid), day, world, px);
}

fn ruler(colour: vec3<f32>, day: Day, world: vec2<f32>, px: f32) -> vec3<f32> {
  let y = world.y - RULER_Y;
  if (abs(y) > 40.0) { return colour; }
  let tick = (fract(world.x / GRID_STEP + 0.5) - 0.5) * GRID_STEP;
  let rule = min(abs(y) - 0.5 * TICK, max(abs(tick) - 0.5 * TICK, abs(y + 9.0) - 9.0));
  let ruled = mix(colour, tone(day, RULER), cover(rule, px));
  let j = i32(round(world.x / SPACING));
  let at = vec2<f32>(world.x - f32(j) * SPACING, y + 24.0);
  let diamond = (abs(at.x) + abs(at.y)) * 0.7071 - 13.0;
  return paint(ruled, STATION[station_of(j)], diamond, 4.0, px);
}
`;
