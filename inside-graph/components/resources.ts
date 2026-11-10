import { fonts, palette } from "../../src/shared/design/palette.js";
import { product } from "../clock.js";
import type { Scalar } from "../clock.js";
import { block, paper, square, words } from "../frame/artwork.js";
import { at, local, zoom } from "../graph/drawing.js";
import type { Drawing, Pose } from "../graph/drawing.js";

export interface Resource {
  readonly width: number;
  readonly height: number;
  readonly draw: (draw: Drawing, pose: Pose, opacity: Scalar) => void;
}

function frame(draw: Drawing, pose: Pose, width: number, height: number, opacity: Scalar): void {
  draw.shape({
    position: at(pose, 0, 0),
    width: product(width, pose.scale),
    height: product(height, pose.scale),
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
  draw(draw, pose, opacity) {
    frame(draw, pose, 132, 132, opacity);
    const centre = local(pose, 66, 66);
    block(draw, centre.x, centre.y, product(92, pose.scale), { opacity });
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
  draw(draw, pose, opacity) {
    for (let cell = 0; cell < 12; cell++) {
      const x = (cell % 6) * 50;
      const y = Math.floor(cell / 6) * 54;
      draw.shape({
        position: at(pose, x, y),
        width: product(46, pose.scale),
        height: product(46, pose.scale),
        fill_paint: palette.paper,
        stroke_enabled: true,
        stroke_paint: palette.ink,
        stroke_width: 1.5,
        opacity,
      });
      const glyph = glyphs[cell];
      if (glyph)
        draw.text({
          content: glyph[0],
          font_family: glyph[1],
          font_size: 36,
          font_weight: glyph[1] === fonts.sans ? 600 : 400,
          position: at(pose, x + 12, y - 1),
          scale: zoom(pose),
          render_mode: "msdf",
          opacity,
        });
    }
  },
};

/** The merge pass's render target: the whole frame. */
const target: Resource = {
  width: 192,
  height: 108,
  draw(draw, pose, opacity) {
    const inner: Pose = { ...pose, scale: product(pose.scale, 0.2) };
    paper(draw, inner, opacity, false);
    words(draw, inner, { opacity });
    square(draw, inner, { opacity });
  },
};

/** The output pass's staging buffer that frames are read back through. */
const buffer: Resource = {
  width: 320,
  height: 24,
  draw(draw, pose, opacity) {
    for (let cell = 0; cell < 10; cell++)
      draw.shape({
        position: at(pose, cell * 32, 0),
        width: product(28, pose.scale),
        height: product(24, pose.scale),
        fill_paint: [palette.orange, palette.ink, palette.paper, palette.ink][cell % 4]!,
        stroke_enabled: cell % 4 === 2,
        stroke_paint: palette.ink,
        stroke_width: 1.5,
        opacity,
      });
  },
};

export const resources = [texture, atlas, target, buffer] as const;
