import { nodes as n, wgslShader, type Num } from "@lumiscia/lumen-shared";
import type { Point, View } from "./view.js";
import type { Hex } from "../theme.js";
import type { Layer } from "./layers.js";

/**
 * A ground that runs from `ground` to `deep` along `tilt`, with a pattern in `ink` over it at
 * `strength`. `kind` 0 is a halftone field whose dots grow toward the deep side on a grid turned
 * by `turn`; 1 is contour lines `weight` px wide, `cell` px apart, round `centre`; 2 is `cell`
 * sun rays round `centre`. `phase` moves each pattern along. `view` is where `pivot` lands on screen,
 * its turn in radians and its scale, so the ground can be seen small inside a window.
 */
const shader = wgslShader({
  uniforms: {
    ground: "vec3<f32>",
    deep: "vec3<f32>",
    ink: "vec3<f32>",
    kind: "f32",
    centre: "vec2<f32>",
    tilt: "f32",
    turn: "f32",
    cell: "f32",
    weight: "f32",
    strength: "f32",
    phase: "f32",
    pivot: "vec2<f32>",
    view: "vec4<f32>",
  },
  shader: /* wgsl */ `
@compute @workgroup_size(8, 8, 1)
fn cs_main(@builtin(global_invocation_id) id: vec3<u32>) {
  let size = textureDimensions(output);
  if (id.x >= size.x || id.y >= size.y) { return; }
  let res = lumen.resolution;
  let zoom = max(uniforms.view.w, 0.01);
  let q = (vec2<f32>(id.xy) + 0.5 - uniforms.view.xy) / zoom;
  let turn = vec2<f32>(cos(uniforms.view.z), sin(uniforms.view.z));
  let p = uniforms.pivot + vec2<f32>(turn.x * q.x + turn.y * q.y, turn.x * q.y - turn.y * q.x);
  let aa = 0.75 / zoom;
  let d = p - uniforms.centre;
  let along = vec2<f32>(cos(uniforms.tilt), sin(uniforms.tilt));
  let g = smoothstep(-0.6, 0.6, dot(p / res - 0.5, along));
  var colour = mix(lumen_linear_to_srgb(uniforms.ground), lumen_linear_to_srgb(uniforms.deep), g);
  let cell = max(uniforms.cell, 1.0);
  var cover = 0.0;
  if (uniforms.kind < 0.5) {
    let c = cos(uniforms.turn);
    let s = sin(uniforms.turn);
    let grid = vec2<f32>(c * d.x + s * d.y, c * d.y - s * d.x) + vec2<f32>(uniforms.phase * cell, 0.0);
    let local = grid - (floor(grid / cell) + 0.5) * cell;
    let swell = 0.5 + 0.5 * sin(dot(p, vec2<f32>(0.0031, 0.0047)) - uniforms.phase * 2.1);
    let r = cell * 0.5 * clamp(g * 1.2 - 0.25 + 0.3 * swell, 0.0, 0.92);
    cover = 1.0 - smoothstep(r - aa, r + aa, length(local));
  } else if (uniforms.kind < 1.5) {
    let a = atan2(d.y, d.x);
    let wobble = 1.0 + 0.06 * sin(3.0 * a + uniforms.phase * 0.7) + 0.035 * sin(5.0 * a - uniforms.phase * 1.1);
    let u = length(d * vec2<f32>(1.0, 1.2)) * wobble / cell - uniforms.phase;
    let dist = min(fract(u), 1.0 - fract(u)) * cell;
    cover = 1.0 - smoothstep(uniforms.weight * 0.5 - aa, uniforms.weight * 0.5 + aa, dist);
  } else {
    let s = fract(atan2(d.y, d.x) / 6.2831853 * cell + uniforms.phase);
    let t = fract(s - 0.25);
    let width = 6.2831853 * max(length(d), 1.0) / cell;
    let signed = (0.25 - min(t, 1.0 - t)) * width;
    cover = smoothstep(-aa, aa, signed) * smoothstep(40.0, 260.0, length(d));
  }
  colour = mix(colour, lumen_linear_to_srgb(uniforms.ink), cover * uniforms.strength);
  textureStore(output, vec2<i32>(id.xy), vec4<f32>(lumen_srgb_to_linear(colour), 1.0));
}
`,
});

export interface GroundOptions {
  readonly ground: Hex;
  readonly deep: Hex;
  readonly ink: Hex;
  readonly kind: "dots" | "contours" | "rays";
  readonly centre: readonly [Num, Num];
  /** Degrees. */
  readonly tilt: number;
  /** Degrees. */
  readonly turn?: Num;
  readonly cell: number;
  readonly weight?: number;
  readonly strength: number;
  readonly phase: Num;
  readonly pivot?: Point;
  readonly view?: View;
}

const KINDS = { dots: 0, contours: 1, rays: 2 } as const;
const RAD = Math.PI / 180;

const radians = (degrees: Num): Num =>
  typeof degrees === "number" ? degrees * RAD : degrees.mul(RAD);

export function ground(options: GroundOptions): Layer {
  const pivot = options.pivot ?? [960, 540];
  const view = options.view ?? { x: pivot[0], y: pivot[1], rotate: 0, scale: 1 };
  return n.wgsl_shader({
    ...shader.node({
      ground: options.ground,
      deep: options.deep,
      ink: options.ink,
      kind: KINDS[options.kind],
      centre: [options.centre[0], options.centre[1]],
      tilt: options.tilt * RAD,
      turn: radians(options.turn ?? 0),
      cell: options.cell,
      weight: options.weight ?? 2,
      strength: options.strength,
      phase: options.phase,
      pivot: [pivot[0], pivot[1]],
      view: [view.x, view.y, radians(view.rotate), view.scale],
    }).params,
    source: n.background({ paint: options.ground }),
  });
}
