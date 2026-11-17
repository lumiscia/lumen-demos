import {
  nodes as n,
  pow,
  wgslShader,
  type Expr,
  type Num,
  type Vec2,
} from "@lumiscia/lumen-shared";
import type { Hex } from "../theme.js";
import { ANCHOR, type Camera } from "./camera.js";
import type { Layer } from "./sheet.js";

/**
 * The ground under the chart, in `ground` with a pattern in `deep` at `strength`. `kind` 0 is a
 * halftone field on a grid `cell` px apart, turned by `turn` radians, whose dots swell and shrink
 * in slow waves; 1 is `count` sun rays round `centre`, each cut a little wider or narrower than
 * the next. The pattern is seen through `view` (anchor, turn in radians, zoom) looking at `focus`,
 * so it travels with the camera, and `phase` moves it along.
 */
const shader = wgslShader({
  uniforms: {
    ground: "vec3<f32>",
    deep: "vec3<f32>",
    kind: "f32",
    view: "vec4<f32>",
    focus: "vec2<f32>",
    centre: "vec2<f32>",
    turn: "f32",
    cell: "f32",
    count: "f32",
    strength: "f32",
    phase: "f32",
  },
  shader: /* wgsl */ `
fn hash(x: f32) -> f32 { return fract(sin(x * 127.1) * 43758.5453); }
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let p = vec2<f32>(id.xy) + 0.5;
  let zoom = max(uniforms.view.w, 0.01);
  let c = cos(uniforms.view.z);
  let s = sin(uniforms.view.z);
  let d = (p - uniforms.view.xy) / zoom;
  let q = vec2<f32>(c * d.x + s * d.y, c * d.y - s * d.x) + uniforms.focus;
  var cover = 0.0;
  if (uniforms.kind < 0.5) {
    let cell = max(uniforms.cell, 2.0);
    let ct = cos(uniforms.turn);
    let st = sin(uniforms.turn);
    let g = vec2<f32>(ct * q.x + st * q.y, ct * q.y - st * q.x) + vec2<f32>(uniforms.phase * 9.0, uniforms.phase * -4.0);
    let index = floor(g / cell);
    let local = g - (index + 0.5) * cell;
    let centre = (index + 0.5) * cell;
    let wave = 0.5 + 0.5 * sin(dot(centre, vec2<f32>(0.0047, 0.0021)) - uniforms.phase * 1.3)
      * sin(dot(centre, vec2<f32>(-0.0018, 0.0039)) + uniforms.phase * 0.9);
    let r = cell * (0.08 + 0.3 * wave);
    let aa = 0.8 / zoom;
    cover = 1.0 - smoothstep(r - aa, r + aa, length(local));
  } else {
    let e = p - uniforms.centre;
    let a = (atan2(e.y, e.x) - uniforms.view.z) / 6.2831853 * uniforms.count + uniforms.phase;
    let sector = floor(a);
    let half = 0.18 + 0.2 * hash(sector - floor(sector / uniforms.count) * uniforms.count + 3.0);
    let arc = 6.2831853 * max(length(e), 1.0) / uniforms.count;
    let edge = (abs(fract(a) - 0.5) - half) * arc;
    cover = (1.0 - smoothstep(-0.8, 0.8, edge)) * smoothstep(120.0, 420.0, length(e));
  }
  let colour = mix(lumen_linear_to_srgb(uniforms.ground), lumen_linear_to_srgb(uniforms.deep), cover * uniforms.strength);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lumen_srgb_to_linear(colour), 1.0));
}
`,
});

export interface GroundOptions {
  readonly ground: Hex;
  readonly deep: Hex;
  readonly kind: "dots" | "rays";
  readonly camera: Camera;
  /** How much of the camera's move the pattern follows, 0 to 1. */
  readonly follow: number;
  readonly cell?: number;
  /** Radians. */
  readonly turn?: number;
  readonly count?: number;
  readonly centre?: Expr<Vec2>;
  readonly strength: number;
  readonly phase: Num;
}

const RAD = Math.PI / 180;

export function ground(options: GroundOptions): Layer {
  const { camera, follow } = options;
  return n.wgsl_shader({
    ...shader.node({
      ground: options.ground,
      deep: options.deep,
      kind: options.kind === "dots" ? 0 : 1,
      view: [ANCHOR[0], ANCHOR[1], camera.rotate.mul(RAD * follow), pow(camera.zoom, follow)],
      focus: [camera.x.mul(follow), camera.y.mul(follow)],
      centre: options.centre ?? [ANCHOR[0], ANCHOR[1]],
      turn: options.turn ?? 0,
      cell: options.cell ?? 30,
      count: options.count ?? 24,
      strength: options.strength,
      phase: options.phase,
    }).params,
    source: n.background({ paint: options.ground }),
  });
}
