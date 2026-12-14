import { expressions as e } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";
import { rect, typeset, type Drawing } from "../../lib/draw.js";
import { times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { hairline, placed, type Pose } from "../lib/pose.js";
import { block, heroSquare, paper, words } from "./artwork.js";

/** What a compiled pass writes, drawn in its own pixels at a pose. */
export interface Resource {
  readonly width: number;
  readonly height: number;
  readonly draw: (pose: Pose, opacity: Num) => Drawing[];
}

function cell(x: number, y: number, width: number, height: number) {
  return { position: [x, y] as [number, number], width, height };
}

/** The shape pass's texture, sized to the square's bounds rather than the whole frame. */
const texture: Resource = {
  width: 132,
  height: 132,
  draw: (pose, opacity) => {
    const edge = hairline(pose, 2);
    return [
      placed(pose, [
        rect(cell(0, 0, 132, 132), {
          fill: palette.paper,
          stroke: palette.ink,
          width: edge,
          opacity,
        }),
        block(66, 66, 92, { opacity }),
      ]),
    ];
  },
};

const glyphs = [
  ["m", fonts.serif],
  ["a", fonts.serif],
  ["k", fonts.serif],
  ["e", fonts.serif],
  ["i", fonts.sans],
  ["t", fonts.sans],
  ["m", fonts.sans],
  ["o", fonts.sans],
  ["v", fonts.sans],
  ["e", fonts.sans],
  [".", fonts.sans],
] as const;

/** The text pass's shared glyph atlas: each glyph the artwork needs, packed once. */
const atlas: Resource = {
  width: 300,
  height: 100,
  draw: (pose, opacity) => [
    placed(
      pose,
      Array.from({ length: 12 }, (_, index) => {
        const x = (index % 6) * 50;
        const y = Math.floor(index / 6) * 54;
        const glyph = glyphs[index];
        return [
          rect(cell(x, y, 46, 46), {
            fill: palette.paper,
            stroke: palette.ink,
            width: hairline(pose, 1.5),
            opacity,
          }),
          ...(glyph
            ? [
                typeset(
                  {
                    content: glyph[0],
                    font_family: glyph[1],
                    font_size: 36,
                    font_weight: glyph[1] === fonts.sans ? 600 : 400,
                    position: e.vec2(x + 12, y - 1),
                  },
                  { fill: palette.ink, opacity },
                ),
              ]
            : []),
        ];
      }).flat(),
    ),
  ],
};

/** The merge pass's render target: the whole frame. */
const target: Resource = {
  width: 192,
  height: 108,
  draw: (pose, opacity) => {
    const frame: Pose = { ...pose, scale: times(pose.scale, 0.2) };
    return [
      paper(frame, opacity, false),
      words(frame, { opacity }),
      heroSquare(frame, { opacity }),
    ];
  },
};

const bufferColors = [palette.orange, palette.ink, palette.paper, palette.ink] as const;

/** The output pass's staging buffer that frames are read back through. */
const buffer: Resource = {
  width: 320,
  height: 24,
  draw: (pose, opacity) => [
    placed(
      pose,
      Array.from({ length: 10 }, (_, index) => {
        const box = cell(index * 32, 0, 28, 24);
        const fill = bufferColors[index % 4]!;
        return fill === palette.paper
          ? rect(box, { fill, stroke: palette.ink, width: hairline(pose, 1.5), opacity })
          : rect(box, { fill, opacity });
      }),
    ),
  ],
};

export const resources = [texture, atlas, target, buffer] as const;
