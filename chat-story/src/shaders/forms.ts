/** A closed outline as a radius for each angle: pointed or rounded lobes, how many, and how deep. */
export interface Outline {
  readonly lobes: "pointed" | "rounded";
  readonly count: number;
  readonly depth: number;
}

/** An outline as the `vec3` that `form` takes. */
export const outlineWgsl = ({ lobes, count, depth }: Outline): string =>
  `vec3<f32>(${lobes === "pointed" ? 1 : 2}, ${count}, ${depth})`;

/**
 * Flat forms with clean edges, in art units with `px` of them to a pixel: an outline's radius at
 * each angle, and a form of three flat rings with a line of ink a unit wide round it and a hard
 * ink shadow two units below and to the right. Edges are measured across the outline rather than
 * along the radius, so lines keep their width round steep points. Expects `INK`.
 */
export const FORMS_WGSL = /* wgsl */ `
// How much of a pixel px wide lies inside an edge d away, d being negative inside.
fn cover(d: f32, px: f32) -> f32 {
  return clamp(0.5 - d / px, 0.0, 1.0);
}

fn outline_of(o: vec3<f32>, angle: f32) -> f32 {
  if (o.x < 1.5) {
    return 1.0 - o.z + o.z * pow(abs(cos(o.y * (angle + 1.5707963) / 2.0)), 0.7);
  }
  return 1.0 - o.z * 0.5 + o.z * 0.5 * cos(o.y * (angle + 1.5707963));
}

// Where a point is from a form turned by turn: its distance from the middle, and the outline's
// radius that way and how fast that radius changes with the angle.
struct Reach { dist: f32, edge: f32, slope: f32 }

fn reach(o: vec3<f32>, r: f32, turn: f32, centre: vec2<f32>, s: vec2<f32>) -> Reach {
  let d = s - centre;
  let angle = atan2(d.y, d.x) - turn;
  let slope = r * (outline_of(o, angle + 0.01) - outline_of(o, angle - 0.01)) / 0.02;
  return Reach(max(length(d), 1e-3), r * outline_of(o, angle), slope);
}

// How far past the contour at a share of the outline a point lies, across that contour.
fn past(k: Reach, share: f32) -> f32 {
  let lean = share * k.slope / k.dist;
  return (k.dist - share * k.edge) / sqrt(1.0 + lean * lean);
}

fn form(under: vec3<f32>, s: vec2<f32>, px: f32, o: vec3<f32>, r: f32, turn: f32, centre: vec2<f32>, outer: vec3<f32>, middle: vec3<f32>, inner: vec3<f32>) -> vec3<f32> {
  if (length(s - centre) > r * 1.2 + 4.0) { return under; }
  var colour = mix(under, INK, cover(past(reach(o, r, turn, centre, s - 2.0), 1.0) - 1.0, px));
  let k = reach(o, r, turn, centre, s);
  colour = mix(colour, INK, cover(past(k, 1.0) - 1.0, px));
  var ring = mix(middle, inner, cover(past(k, 0.36), px));
  ring = mix(outer, ring, cover(past(k, 0.68), px));
  return mix(colour, ring, cover(past(k, 1.0), px));
}
`;
