import type { HexColor, Num } from "@lumiscia/lumen-shared";
import { path, type Drawing } from "../../lib/draw.js";
import { canvas } from "../../theme.js";

/** A printed dot grid: the paper's texture, drawn as one path. */
export function dotGrid(color: HexColor, opacity: Num, pitch = 40): Drawing {
  const dots: string[] = [];
  for (let y = pitch / 2; y < canvas.height; y += pitch)
    for (let x = pitch / 2; x < canvas.width; x += pitch) dots.push(`M ${x} ${y} h 3 v 3 h -3 Z`);
  return path({ data: dots.join(" ") }, { fill: color, opacity });
}

/** Hairline grid for the GPU's dark field. */
export function lineGrid(color: HexColor, opacity: Num, pitch = 54): Drawing {
  const lines: string[] = [];
  for (let x = 6; x < canvas.width; x += pitch) lines.push(`M ${x} 0 L ${x} ${canvas.height}`);
  for (let y = 30; y < canvas.height; y += pitch) lines.push(`M 0 ${y} L ${canvas.width} ${y}`);
  return path({ data: lines.join(" ") }, { stroke: color, width: 1, opacity });
}
