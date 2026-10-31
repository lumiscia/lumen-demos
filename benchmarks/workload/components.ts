import { eject } from "./camera.js";
import { colors } from "./constants.js";
import type { Layer } from "./types.js";

export function card(
  shot: number,
  slot: number,
  id: string,
  x: number,
  y: number,
  word: string,
  color: Layer["color"],
): Layer[] {
  const foreground = color === colors.ink ? colors.paper : colors.ink;
  const transform = (dx = 0, dy = 0) => eject(shot, slot, x, y, dx, dy);
  return [
    { id: `${id}-paper`, kind: "rectangle", width: 360, height: 220, color, ...transform() },
    {
      id: `${id}-rule`,
      kind: "rectangle",
      width: 304,
      height: 2,
      color: foreground,
      ...transform(28, 66),
    },
    {
      id: `${id}-number`,
      kind: "text",
      content: `0${slot + 1}`,
      font: "Geist Mono",
      size: 22,
      weight: 400,
      color: foreground,
      ...transform(28, 20),
    },
    {
      id: `${id}-word`,
      kind: "text",
      content: word,
      font: "Instrument Serif",
      size: 54,
      weight: 400,
      color: foreground,
      ...transform(26, 104),
    },
  ];
}
