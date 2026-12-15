import type { ShaderSource } from "../lib/gl.js";

// One pass over the painted scene, including the coarser pixels and stronger colour split on cuts.
export const crt: ShaderSource = {
  uniforms: ["kick", "aberration", "dither", "fit"],
  body: `
uniform sampler2D src;
const int bayer[16] = int[16](0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5);

vec3 lens(vec2 p) {
  vec2 middle = resolution * 0.5;
  vec2 d = (p - middle) * fit;
  d *= 1.0 + 0.034 * dot(d,d) / dot(middle,middle);
  vec2 uv = 0.5 + d / resolution;
  vec2 shift = d / resolution * aberration;
  return vec3(texture(src,uv-shift).r, texture(src,uv).g, texture(src,uv+shift).b);
}

vec3 lift(vec3 c) {
  vec3 linear = mix(c/12.92, pow((c+0.055)/1.055, vec3(2.4)), step(0.04045,c));
  return min(vec3(1.), 1.055 * pow(linear*1.12 + vec3(0.008,0.004,0.018), vec3(1./2.4)) - 0.055);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
  float pitch = round(kick * 5. + 4.);
  vec2 center = floor(p/pitch)*pitch + floor((pitch-1.)*.5) + .5;
  vec3 c = mix(lens(p), lens(center), kick*.66 + .17);
  ivec2 cell = ivec2(p/4.) % 4;
  float threshold = (float(bayer[cell.x + cell.y*4]) + .5) / 16.;
  c = lift(mix(c, floor(c*6. + threshold)/6., dither));
  if (mod(p.y,6.) < 3.) c = mix(c, vec3(0,6,44)/255., 22./255.);
  float r = length(p/resolution - .5) / .707;
  float shade = (min(r,.5)*26. + max(0.,r-.5)*76.) / 255.;
  fragColor = vec4(mix(c, vec3(5,0,25)/255., shade), 1.);
}`,
};
