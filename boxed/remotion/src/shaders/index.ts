import type { ShaderSource } from "../lib/gl.js";

// GLSL ports of the Lumen package's src/shaders/*.ts. `pixel()` matches WGSL's `id.xy`.
const common = `
vec2 pixel() { return vec2(floor(gl_FragCoord.x), resolution.y - 1.0 - floor(gl_FragCoord.y)); }
float hash(vec2 cell) {
  vec3 p = fract(cell.xyx * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
`;

/** Counter-rotating spokes and a travelling grid behind the product. */
export const light: ShaderSource = {
  uniforms: ["beat"],
  body: `${common}
void main() {
  vec2 p = (pixel() + 0.5 - resolution * 0.5) / resolution.y;
  float t = beat;
  vec3 ice = vec3(0.34, 0.86, 1.0);
  float wave = p.y + 0.19*sin(p.x*3.2 + t*0.32) + 0.086*sin(p.x*5.0 + t*0.52);
  vec3 blue = mix(vec3(0.008, 0.045, 0.41), vec3(0.01, 0.52, 0.97), 0.52 + 0.48*sin(wave*6.0 + t*0.38));
  float ribbon = 0.7*exp(-abs(wave+0.07)*9.0) + 0.27*exp(-abs(wave+0.09)*146.0)
               + 0.4*exp(-abs(wave+0.13)*238.0) + 0.1*pow(0.5 + 0.5*cos(wave*209.0), 4.0);
  vec2 d = p - vec2(-0.15, 0.06);
  float angle = atan(d.y, d.x);
  float rays = pow(clamp(0.5 + 0.25*sin(53.0*angle+t) + 0.25*sin(97.0*angle-t), 0.0, 1.0), 3.0);
  float rings = pow(clamp(cos(33.0*length(d)-6.0*t), 0.0, 1.0), 8.0);
  vec2 grid = abs(fract(vec2(0.95*p.x-0.315*p.y, 0.315*p.x+0.95*p.y)*13.0 + vec2(t*0.58, 0.0)) - 0.5);
  float lines = smoothstep(0.481, 0.498, max(grid.x, grid.y));
  vec3 color = blue + ice*(ribbon + 0.29*rays + 0.23*rings + 0.14*lines);
  fragColor = vec4(color, 1.0);
}`,
};

/** The arcade sky: stepped gradient, twinkling stars and a striped sun. */
export const sunsetSky: ShaderSource = {
  uniforms: ["beat", "sunX"],
  body: `${common}
void main() {
  vec2 p = pixel();
  float t = beat;
  float radius = distance(p, vec2(sunX, 101.0));
  vec3 gradient = mix(vec3(0.072, 0.017, 0.35), vec3(0.97, 0.2, 0.59), smoothstep(15.0, 165.0, p.y));
  vec3 c = floor((gradient + vec3(0.59, 0.4, 0.13)*exp(-radius/64.0))*22.0)/22.0;
  vec2 stars = (p + vec2(4.32*t, 0.0))/24.0;
  float seed = hash(floor(stars));
  if (seed > 0.73 && length(fract(stars)-0.5) < 0.05+0.04*sin(t*5.0+seed*71.0)) {
    c = vec3(1.0);
  }
  float stripe = fract((p.y-128.0)*0.15);
  if (radius < 51.0 && (p.y < 101.0 || stripe > 0.13 + (p.y-101.0)*0.004)) {
    c = mix(vec3(1.0, 1.0, 0.58), vec3(1.0, 0.42, 0.14), smoothstep(70.0, 150.0, p.y));
  }
  fragColor = vec4(c, 1.0);
}`,
};

/** The arcade water below the hills, with the sun's reflection and rolling bands. */
export const water: ShaderSource = {
  uniforms: ["beat", "sunX"],
  body: `${common}
void main() {
  vec2 p = pixel();
  if (p.y <= 164.0) { fragColor = vec4(0.0); return; }
  float t = beat;
  float wave = hash(vec2(floor(p.x/16.0+sin(p.y*0.58)+3.0*t), p.y));
  vec3 c = mix(vec3(0.09, 0.63, 0.93), vec3(0.06, 0.038, 0.38), smoothstep(164.0, 243.0, p.y)) + 0.14*wave;
  if (abs(p.x-sunX) < 5.0+65.0*wave && wave > 0.28) {
    c = mix(vec3(1.0, 0.6, 0.04), vec3(1.0, 0.35, 0.62), wave);
  }
  if (fract(480.0/(p.y-116.0)+t*0.87) < 0.13) { c += vec3(0.09, 0.23, 0.27); }
  fragColor = vec4(c, 1.0);
}`,
};

/** The flight's sky and ocean on a 480 × 360 grid. */
export const sea: ShaderSource = {
  uniforms: ["beat", "horizon"],
  body: `${common}
void main() {
  vec2 p = (floor(pixel()/resolution*vec2(480.0, 360.0)) - vec2(240.0, 180.0)) / 360.0;
  float t = beat;
  float y = p.y - horizon;
  float sun = length(p - vec2(0.31 - 0.06*t, -0.25));
  vec3 color = mix(vec3(0.07, 0.27, 0.91), vec3(0.29, 0.93, 1.0), smoothstep(-0.47, 0.24, y));
  color += vec3(1.0, 0.85, 0.5) * (0.39*exp(-5.0*sun) + step(sun, 0.103));
  if (y > 0.104) {
    float wave = hash(floor(vec2((p.x + 0.43*t)*24.0 + 7.0*sin(y*377.0), y*234.0)));
    color = mix(vec3(0.01, 0.87, 0.92), vec3(0.01, 0.24, 0.93), smoothstep(0.1, 0.53, y));
    color += 0.38 * step(0.9, wave);
  }
  fragColor = vec4(color, 1.0);
}`,
};

/** The comic burst behind the type effects shot. */
export const halftone: ShaderSource = {
  uniforms: ["word", "size", "angle", "beat"],
  body: `${common}
void main() {
  vec2 p = (pixel() + 0.5 - 0.5*resolution) / resolution.y;
  float a = radians(angle);
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p / size;
  float t = beat;
  float theta = atan(q.y, q.x);
  float dotMask = 1.0 - smoothstep(0.32, 0.36, length(fract(q*58.0)-0.5));
  vec3 ink = 0.54 + 0.46*cos(2.2*word + 0.53 + vec3(0.0, 4.19, 2.09));
  vec3 c = ink*(0.91 - 0.38*dotMask)*(0.62 + 0.38*step(0.3, fract(32.0*theta+3.0*t)));
  float ray = length(q)*(1.0 + 0.98*abs(fract(theta*3.82 + 0.18*t)-0.5) + 0.12*sin(theta*7.0));
  if (ray < 0.59) { c = vec3(0.004, 0.012, 0.077); }
  if (ray < 0.55) { c = mix(vec3(1.0, 0.6, 0.04), vec3(1.0, 0.12, 0.05), 0.65+q.y*0.78) + 0.36*dotMask; }
  if (ray < 0.418) { c = vec3(1.0, 0.94, 0.63); }
  fragColor = vec4(c, 1.0);
}`,
};
