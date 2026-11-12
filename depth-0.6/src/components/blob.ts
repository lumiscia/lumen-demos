import { frame, nodes as n, vec2 } from "@lumiscia/lumen-shared";
import type { Expr, Num } from "@lumiscia/lumen-shared";
import { ringPath } from "../lib/forms.js";
import { CLEAR, H, W, WHITE } from "../theme.js";
import { heat } from "./heat.js";
import { puff } from "./puff.js";

export interface BlobOptions {
  readonly form: Expr<string> | string;
  readonly seed?: number;
  readonly flow?: number;
  readonly scale?: Num;
  readonly rotation?: Num;
  readonly echoes?: number;
  readonly ring?: boolean;
}

/**
 * A morphing window onto flowing light, rimmed and ringed by its own echoes, centred on a
 * transparent canvas so it can be placed in 2D or on an image plane.
 */
export function blob({
  form,
  seed = 11,
  flow = 0.012,
  scale = 1,
  rotation = 0,
  echoes = 4,
  ring = true,
}: BlobOptions) {
  const pose = { position: [W / 2, H / 2] as const, scale: vec2(scale, scale), rotation };
  const line = (width: number, extra = {}) =>
    n.path({
      data: form,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: WHITE,
      stroke_width: width,
      ...pose,
      ...extra,
    });
  const window = n.path({ data: form, fill_paint: WHITE, ...pose });
  return n.raster_multimerge({
    layers: [
      ...(ring
        ? [
            n.path({
              data: ringPath,
              fill_enabled: false,
              stroke_enabled: true,
              stroke_paint: "#9aa0c8",
              stroke_width: 10,
              stroke_dash: [2, 34],
              position: [W / 2, H / 2],
              rotation: frame.mul(0.6),
              opacity: 0.8,
            }),
          ]
        : []),
      line(2, {
        opacity: 0.55,
        repeat: { count: echoes, scale_offset: [0.16, 0.16], opacity_offset: -0.13 },
      }),
      puff(
        n.merge({
          base: n.background({ paint: CLEAR }),
          overlay: heat({ seed, evolution: frame.mul(flow) }),
          mask: window,
        }),
        window,
      ),
      line(5),
    ],
  });
}
