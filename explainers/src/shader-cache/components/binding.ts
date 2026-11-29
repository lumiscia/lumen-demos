import { vec2 } from "@lumiscia/lumen-shared";
import type { Expr, HexColor, NodeProps } from "@lumiscia/lumen-shared";
import { rect, text } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { fonts, palette } from "../../theme.js";
import { eased } from "../lib/motion.js";

export const stripes = (a: HexColor, b: HexColor, end: [number, number]) => ({
  type: "linear" as const,
  spread: "repeat" as const,
  start: [0, 0] as [number, number],
  end,
  stops: [
    [0, a],
    [0.5, a],
    [0.51, b],
    [1, b],
  ] as [number, HexColor][],
});

export function label(
  content: string,
  x: number,
  y: number,
  color: HexColor,
  opacity: Expr<number>,
  size = 26,
) {
  return text({
    content,
    position: [x, y],
    font_family: fonts.mono,
    font_size: size,
    color,
    opacity,
  });
}

/** A texture tile or value chip that flies in from off-stage and docks. */
export function arrival(from: [number, number], to: [number, number], start: number) {
  const fly = eased("out_cubic", start, 0.45);
  return vec2(fly.mul(to[0] - from[0]).add(from[0]), fly.mul(to[1] - from[1]).add(from[1]));
}

/** An incoming copy identical to what is already bound: it merges and nothing is written. */
export function match(
  from: [number, number],
  to: [number, number],
  start: number,
  shape: NodeProps<"shape">,
) {
  const merge = ramp(start + 0.45, 0.3);
  return rect({
    ...shape,
    stroke_enabled: true,
    stroke_paint: palette.lime,
    stroke_width: 4,
    position: arrival(from, to, start),
    opacity: ramp(start, 0.05).mul(merge.oneMinus()).mul(0.85),
  });
}

/** A lime ring expands off a resource that was kept. */
export function kept(x: number, y: number, width: number, height: number, at: number) {
  const grow = eased("out_cubic", at, 0.5);
  const scale = grow.mul(0.12).add(1);
  return rect({
    position: [x - 10, y - 10],
    anchor: [width / 2 + 10, height / 2 + 10],
    width: width + 20,
    height: height + 20,
    border_radius: 14,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.lime,
    stroke_width: 5,
    scale: vec2(scale, scale),
    opacity: ramp(at, 0.04).mul(grow.oneMinus()),
  });
}
