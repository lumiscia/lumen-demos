import { wgslShader } from "@lumiscia/lumen-shared";
import { noise } from "./noise.js";

// The horizon and wave glints step on the same 480 × 360 grid as the reel.
export const sea = wgslShader({
  name: "sea",
  uniforms: { beat: "f32", horizon: "f32" },
  shader: /* wgsl */ `${noise}
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(output))) { return; }
  let p = (floor(vec2f(id.xy)/lumen.resolution*vec2f(480,360)) - vec2f(240,180)) / 360.0;
  let t = uniforms.beat;
  let y = p.y - uniforms.horizon;
  let sun = length(p - vec2f(0.31 - 0.06*t, -0.25));
  var color = mix(vec3f(0.07,0.27,0.91), vec3f(0.29,0.93,1), smoothstep(-0.47,0.24,y));
  color += vec3f(1,0.85,0.5) * (0.39*exp(-5.0*sun) + step(sun,0.103));
  if (y > 0.104) {
    let wave = hash(floor(vec2f((p.x + 0.43*t)*24.0 + 7.0*sin(y*377.0), y*234.0)));
    color = mix(vec3f(0.01,0.87,0.92), vec3f(0.01,0.24,0.93), smoothstep(0.1,0.53,y));
    color += 0.38 * step(0.9,wave);
  }
  textureStore(output,vec2i(id.xy),vec4f(color,1.0));
}
`,
});
