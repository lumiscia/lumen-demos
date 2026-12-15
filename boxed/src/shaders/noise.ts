export const noise = /* wgsl */ `
fn hash(cell: vec2f) -> f32 {
  let p = fract(cell.xyx * vec3f(0.1031,0.103,0.0973));
  let q = p + dot(p,p.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
`;
