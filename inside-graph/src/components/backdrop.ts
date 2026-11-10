import type { HexColor } from "@lumiscia/lumen-shared";
import type { Scalar } from "../clock.js";
import type { Drawing } from "../graph/drawing.js";

/** A printed dot grid: the paper's texture, drawn as one path. */
export function dotGrid(draw: Drawing, color: HexColor, opacity: Scalar, pitch = 40): void {
  const dots: string[] = [];
  for (let y = pitch / 2; y < 1080; y += pitch)
    for (let x = pitch / 2; x < 1920; x += pitch) dots.push(`M ${x} ${y} h 3 v 3 h -3 Z`);
  draw.path({
    data: dots.join(" "),
    fill_enabled: true,
    fill_paint: color,
    stroke_enabled: false,
    opacity,
  });
}

/** Hairline grid for the GPU's dark field. */
export function lineGrid(draw: Drawing, color: HexColor, opacity: Scalar, pitch = 54): void {
  const lines: string[] = [];
  for (let x = 6; x < 1920; x += pitch) lines.push(`M ${x} 0 L ${x} 1080`);
  for (let y = 30; y < 1080; y += pitch) lines.push(`M 0 ${y} L 1920 ${y}`);
  draw.path({ data: lines.join(" "), stroke_paint: color, stroke_width: 1, opacity });
}
