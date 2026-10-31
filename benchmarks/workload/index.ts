import { cards } from "./cards.js";
import { colors, layout } from "./constants.js";
import { field, slot } from "./field.js";
import { headline } from "./headline.js";
import { at } from "./motion.js";
import { shots } from "./shots.js";
import type { Layer } from "./types.js";
export { video, fontAssets, colors } from "./constants.js";
export { evaluate, expression } from "./scalar.js";
export type { Layer, Transform } from "./types.js";

const staged = shots.map((shot, index) => cards(shot, index));

/** Ordered by depth: fields, slot, cards, travelling chips, type, then the fixed masthead. */
export const layers: readonly Layer[] = [
  {
    id: "background",
    kind: "rectangle",
    width: 1920,
    height: 1080,
    color: colors.paper,
    ...at(0, 0),
  },
  ...shots.flatMap(field),
  ...slot(),
  {
    id: "rail",
    kind: "rectangle",
    width: 950,
    height: 2,
    color: colors.ink,
    ...at(layout.rowX, layout.railY),
  },
  ...staged.flatMap((stage) => stage.cards),
  ...staged.flatMap((stage) => stage.chips),
  ...shots.flatMap(headline),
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
    ...at(820, 44),
  },
];
