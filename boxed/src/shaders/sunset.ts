import { wgslShader } from "@lumiscia/lumen-shared";

import { noise } from "./noise.js";

// The hills scroll between the sky and the water. Both passes follow the same sun.
const uniforms = { beat: "f32", sunX: "f32" } as const;

export const sunsetSky = wgslShader({
  name: "sunset_sky",
  uniforms,
  shader: /* wgsl */ `${noise}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(output))) { return; }
  let p = vec2f(id.xy);
  let t = uniforms.beat;
  let radius = distance(p,vec2f(uniforms.sunX,101));
  let gradient = mix(vec3f(0.072,0.017,0.35),vec3f(0.97,0.2,0.59),smoothstep(15.0,165.0,p.y));
  var c = floor((gradient + vec3f(0.59,0.4,0.13)*exp(-radius/64.0))*22.0)/22.0;
  let stars = (p + vec2f(4.32*t,0))/24.0;
  let seed = hash(floor(stars));
  if (seed > 0.73 && length(fract(stars)-0.5) < 0.05+0.04*sin(t*5.0+seed*71.0)) {
    c = vec3f(1);
  }
  let stripe = fract((p.y-128.0)*0.15);
  if (radius < 51.0 && (p.y < 101.0 || stripe > 0.13 + (p.y-101.0)*0.004)) {
    c = mix(vec3f(1,1,0.58),vec3f(1,0.42,0.14),smoothstep(70.0,150.0,p.y));
  }
  textureStore(output,vec2i(id.xy),vec4f(c,1));
}
`,
});

export const water = wgslShader({
  name: "water",
  uniforms,
  shader: /* wgsl */ `${noise}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(output))) { return; }
  let p = vec2f(id.xy);
  if (p.y <= 164.0) { textureStore(output,vec2i(id.xy),vec4f(0)); return; }
  let t = uniforms.beat;
  let wave = hash(vec2f(floor(p.x/16.0+sin(p.y*0.58)+3.0*t),p.y));
  var c = mix(vec3f(0.09,0.63,0.93),vec3f(0.06,0.038,0.38),smoothstep(164.0,243.0,p.y)) + 0.14*wave;
  if (abs(p.x-uniforms.sunX) < 5.0+65.0*wave && wave > 0.28) {
    c = mix(vec3f(1,0.6,0.04),vec3f(1,0.35,0.62),wave);
  }
  if (fract(480.0/(p.y-116.0)+t*0.87) < 0.13) { c += vec3f(0.09,0.23,0.27); }
  textureStore(output,vec2i(id.xy),vec4f(c,1));
}
`,
});
