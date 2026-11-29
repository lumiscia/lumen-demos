import type { Num, NodeValue } from "@lumiscia/lumen-shared";
import { times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { at, local, zoom } from "../lib/pose.js";
import type { Pose } from "../lib/pose.js";
import { paper, block, square, words } from "./artwork.js";
import { shape, text } from "./ink.js";

export interface Resource {
  readonly width: number;
  readonly height: number;
  readonly draw: (pose: Pose, opacity: Num) => NodeValue<"raster">[];
}

function frame(pose: Pose, width: number, height: number, opacity: Num) {
  return shape({
    position: at(pose, 0, 0),
    width: times(width, pose.scale),
    height: times(height, pose.scale),
    fill_paint: palette.paper,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: 2,
    opacity,
  });
}

/** The shape pass's texture, sized to the square's bounds rather than the whole frame. */
const texture: Resource = {
  width: 132,
  height: 132,
  draw(pose, opacity) {
    const centre = local(pose, 66, 66);
    return [
      frame(pose, 132, 132, opacity),
      block(centre.x, centre.y, times(92, pose.scale), { opacity }),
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
  draw(pose, opacity) {
    return Array.from({ length: 12 }, (_, cell) => {
      const x = (cell % 6) * 50;
      const y = Math.floor(cell / 6) * 54;
      const glyph = glyphs[cell];
      return [
        shape({
          position: at(pose, x, y),
          width: times(46, pose.scale),
          height: times(46, pose.scale),
          fill_paint: palette.paper,
          stroke_enabled: true,
          stroke_paint: palette.ink,
          stroke_width: 1.5,
          opacity,
        }),
        ...(glyph
          ? [
              text({
                content: glyph[0],
                font_family: glyph[1],
                font_size: 36,
                font_weight: glyph[1] === fonts.sans ? 600 : 400,
                position: at(pose, x + 12, y - 1),
                scale: zoom(pose),
                render_mode: "msdf",
                opacity,
              }),
            ]
          : []),
      ];
    }).flat();
  },
};

/** The merge pass's render target: the whole frame. */
const target: Resource = {
  width: 192,
  height: 108,
  draw(pose, opacity) {
    const inner: Pose = { ...pose, scale: times(pose.scale, 0.2) };
    return [
      ...paper(inner, opacity, false),
      ...words(inner, { opacity }),
      square(inner, { opacity }),
    ];
  },
};

/** The output pass's staging buffer that frames are read back through. */
const buffer: Resource = {
  width: 320,
  height: 24,
  draw(pose, opacity) {
    return Array.from({ length: 10 }, (_, cell) =>
      shape({
        position: at(pose, cell * 32, 0),
        width: times(28, pose.scale),
        height: times(24, pose.scale),
        fill_paint: [palette.orange, palette.ink, palette.paper, palette.ink][cell % 4]!,
        stroke_enabled: cell % 4 === 2,
        stroke_paint: palette.ink,
        stroke_width: 1.5,
        opacity,
      }),
    );
  },
};

export const resources = [texture, atlas, target, buffer] as const;
