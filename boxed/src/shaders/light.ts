import { wgslShader } from "@lumiscia/lumen-shared";

// Counter-rotating spokes and a travelling grid behind the product.
export const light = wgslShader({
  name: "light",
  uniforms: { beat: "f32" },
  shader: /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= textureDimensions(output))) { return; }
  let p = (vec2f(id.xy) + 0.5 - lumen.resolution * 0.5) / lumen.resolution.y;
  let t = uniforms.beat;
  let ice = vec3f(0.34, 0.86, 1.0);
  let wave = p.y + 0.19*sin(p.x*3.2 + t*0.32) + 0.086*sin(p.x*5.0 + t*0.52);
  let blue = mix(vec3f(0.008, 0.045, 0.41), vec3f(0.01, 0.52, 0.97), 0.52 + 0.48*sin(wave*6.0 + t*0.38));
  let ribbon = 0.7*exp(-abs(wave+0.07)*9.0) + 0.27*exp(-abs(wave+0.09)*146.0)
             + 0.4*exp(-abs(wave+0.13)*238.0) + 0.1*pow(0.5 + 0.5*cos(wave*209.0), 4.0);

  let d = p - vec2f(-0.15, 0.06);
  let angle = atan2(d.y, d.x);
  let rays = pow(saturate(0.5 + 0.25*sin(53.0*angle+t) + 0.25*sin(97.0*angle-t)), 3.0);
  let rings = pow(saturate(cos(33.0*length(d)-6.0*t)), 8.0);
  let grid = abs(fract(vec2f(0.95*p.x-0.315*p.y, 0.315*p.x+0.95*p.y)*13.0 + vec2f(t*0.58,0.0)) - 0.5);
  let lines = smoothstep(0.481, 0.498, max(grid.x,grid.y));
  let color = blue + ice*(ribbon + 0.29*rays + 0.23*rings + 0.14*lines);
  textureStore(output, vec2i(id.xy), vec4f(color, 1.0));
}
`,
});
