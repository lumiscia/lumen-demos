import { at } from "./camera.js";
import { colors } from "./constants.js";
import { scenes } from "./scenes.js";
import type { Layer } from "./types.js";
export { video, fontAssets, colors } from "./constants.js";
export { evaluate, expression } from "./scalar.js";
export type { Layer, Transform } from "./types.js";

export const layers: readonly Layer[] = [
  {
    id: "background",
    kind: "rectangle",
    width: 1920,
    height: 1080,
    color: colors.paper,
    ...at(0, 0),
  },
  ...scenes(),
  {
    id: "masthead",
    kind: "text",
    content: "FIELD NOTES",
    font: "Geist Mono",
    size: 24,
    weight: 400,
    color: colors.ink,
    ...at(110, 44),
  },
  {
    id: "folio",
    kind: "text",
    content: "MOTION / 2026",
    font: "Geist Mono",
    size: 24,
    weight: 400,
    color: colors.ink,
    ...at(1570, 44),
  },
];
