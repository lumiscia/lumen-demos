import { wgslShader } from "@lumiscia/lumen-shared";

export const halftone = wgslShader({
  name: "halftone",
  uniforms: { word: "f32", size: "f32", angle: "f32", beat: "f32" },
  shader: /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(output))) { return; }
  let p = (vec2f(id.xy) + 0.5 - 0.5*lumen.resolution) / lumen.resolution.y;
  let a = radians(uniforms.angle);
  let q = mat2x2f(cos(a), -sin(a), sin(a), cos(a)) * p / uniforms.size;
  let t = uniforms.beat;
  let theta = atan2(q.y,q.x);
  let dot = 1.0 - smoothstep(0.32, 0.36, length(fract(q*58.0)-0.5));
  let ink = 0.54 + 0.46*cos(2.2*uniforms.word + 0.53 + vec3f(0,4.19,2.09));
  var c = ink*(0.91 - 0.38*dot)*(0.62 + 0.38*step(0.3,fract(32.0*theta+3.0*t)));
  let ray = length(q)*(1.0 + 0.98*abs(fract(theta*3.82 + 0.18*t)-0.5) + 0.12*sin(theta*7.0));
  if (ray < 0.59) { c = vec3f(0.004,0.012,0.077); }
  if (ray < 0.55) { c = mix(vec3f(1,0.6,0.04),vec3f(1,0.12,0.05),0.65+q.y*0.78) + 0.36*dot; }
  if (ray < 0.418) { c = vec3f(1.0,0.94,0.63); }
  textureStore(output, vec2i(id.xy), vec4f(c,1.0));
}
`,
});
