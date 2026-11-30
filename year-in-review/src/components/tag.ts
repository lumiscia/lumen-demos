import type { Point } from "../lib/geometry.js";
import { rectangle } from "../lib/outlines.js";
import { sheet } from "../lib/sheet.js";
import type { Face, Hex } from "../theme.js";
import { draw, type Layer } from "./layers.js";
import type { Lens } from "./lens.js";
import type { Measure } from "./measure.js";
import { paper } from "./paper.js";
import { text, type Span } from "./text.js";

export interface TagOptions {
  readonly lens: Lens;
  readonly measure: Measure;
  readonly content: readonly Span[];
  readonly face: Face;
  readonly paper: Hex;
  readonly ink: Hex;
  /** Where the middle of the line sits, and of the tag under it. */
  readonly at: Point;
  readonly rotation: number;
  readonly arrive: number;
  readonly seed: number;
  readonly shadow: Hex;
}

const SIZE = 62;
const BLANK = { width: 400, height: 112 } as const;

/** A line of text on a paper tag cut to fit it, the tag landing just before the words. */
export function tag(options: TagOptions): Layer[] {
  const { lens, content, face, at, rotation, arrive } = options;
  const width = options.measure({ content, face, size: SIZE });
  return [
    draw(
      lens,
      paper({
        lens,
        sheet: sheet(rectangle(BLANK.width, BLANK.height), { seed: options.seed, creases: 2 }),
        colour: options.paper,
        at,
        rotation,
        scale: [width.add(80).div(BLANK.width), 1],
        arrive: arrive - 4,
        shadow: options.shadow,
      }),
    ),
    text({
      lens,
      content,
      face,
      size: SIZE,
      align: "center",
      middle: true,
      colour: options.ink,
      at,
      rotation,
      arrive,
    }),
  ];
}
