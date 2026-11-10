import { fonts, palette } from "../../src/shared/design/palette.js";
import { appear, blip, expression, gate, move, product, sum, vector } from "../clock.js";
import { lineGrid } from "../components/backdrop.js";
import { COMMAND } from "../components/card.js";
import { finished, rendered } from "../components/schedule.js";
import { imprint, square, words } from "../frame/artwork.js";
import { label } from "../graph/drawing.js";
import type { Drawing } from "../graph/drawing.js";
import { target, targetPose } from "../layout.js";
import { times } from "../timeline.js";

const LANES = ["shape", "text", "multimerge", "output"] as const;
const SPEED = 110;
const [first] = rendered;

/** Tiles each pass writes in the first frame: everything, the square, the words, then everything. */
function touched(pass: number, column: number, row: number): boolean {
  if (pass === 1) return column >= 10 && column <= 14 && row >= 2 && row <= 6;
  if (pass === 2) return column >= 1 && column <= 10 && row >= 1 && row <= 6;
  return true;
}

export function gpu(draw: Drawing): void {
  const end = times.readback + 3.6;
  const open = move(0, 1, times.gpu, times.gpu + 0.8);
  draw.shape({
    position: vector(
      product(COMMAND.x, sum(1, product(-1, open))),
      product(COMMAND.y, sum(1, product(-1, open))),
    ),
    width: sum(COMMAND.width, product(1920 - COMMAND.width, open)),
    height: sum(COMMAND.height, product(1080 - COMMAND.height, open)),
    fill_paint: palette.ink,
    opacity: gate(times.bar, end),
    motion_blur: 180,
  });
  lineGrid(
    draw,
    "#2b2b28",
    product(gate(times.gpu, end), appear(times.gpu + 0.6, times.gpu + 1.1)),
  );

  const visible = gate(times.gpu + 0.6, end);
  for (const [lane, name] of LANES.entries()) {
    const y = 150 + lane * 34;
    label(
      draw,
      name,
      340,
      y - 10,
      palette.muted,
      product(visible, appear(times.gpu + 0.7 + lane * 0.08, times.gpu + 1)),
    );
    draw.shape({
      position: [target.x, y],
      width: 864,
      height: 1,
      fill_paint: "#3a3a36",
      opacity: visible,
    });
    for (const frame of rendered) {
      const start = frame.start + lane * frame.pass;
      draw.shape({
        position: [target.x + (start - times.render) * SPEED, y - 9],
        width: product(
          Math.max(2, Math.round(frame.pass * SPEED) - 3),
          move(0, 1, start, start + frame.pass, "linear"),
        ),
        height: 18,
        fill_paint: palette.lime,
        opacity: visible,
      });
    }
  }

  const passes = rendered.flatMap((frame, index) =>
    [0, 1, 2, 3].map((pass) => ({ at: frame.start + pass * frame.pass, pass, index })),
  );
  for (let row = 0; row < target.rows; row++)
    for (let column = 0; column < target.columns; column++) {
      const x = target.x + column * target.tile + 1;
      const y = target.y + row * target.tile + 1;
      const wave = (column + row) * 0.025;
      const fill = move(0, 1, first!.start + wave, first!.start + wave + 0.3, "out_back");
      draw.shape({
        position: [x, y],
        width: target.tile - 2,
        height: target.tile - 2,
        anchor: [(target.tile - 2) / 2, (target.tile - 2) / 2],
        scale: vector(fill, fill),
        fill_paint: palette.paper,
        opacity: visible,
      });
      const flashes = passes
        .filter(({ pass, index }) => index > 0 || touched(pass, column, row))
        .map(({ at, pass, index }) =>
          index === 0
            ? blip(at + (pass === 3 ? row * 0.06 : wave), 0.45, 0.85)
            : blip(at + (column + row) * 0.006, 0.22, 0.55),
        );
      draw.shape({
        position: [x, y],
        width: target.tile - 2,
        height: target.tile - 2,
        fill_paint: palette.lime,
        opacity: product(visible, sum(...flashes)),
      });
    }

  const shown = gate(first!.start + first!.pass, end);
  square(draw, targetPose, {
    opacity: shown,
    grow: move(0, 1, first!.start + first!.pass * 1.6, first!.start + first!.pass * 2, "out_back"),
  });
  const writing = first!.start + first!.pass * 2.2;
  words(draw, targetPose, {
    opacity: gate(writing, end),
    glyphs: {
      glyph_opacity: expression(
        `clamp((frame - ${Math.round(writing * 30)} - glyph * 2) / 3, 0, 1)`,
      ),
    },
  });
  imprint(draw, targetPose, {
    opacity: gate(first!.start + first!.pass * 3, end),
    reveal: move(0, 1, first!.start + first!.pass * 3, finished(first!), "out_cubic"),
  });
  draw.shape({
    position: vector(
      target.x - 6,
      sum(target.y, move(0, 486, first!.start + first!.pass * 3, finished(first!), "linear")),
    ),
    width: 876,
    height: 4,
    fill_paint: palette.lime,
    opacity: gate(first!.start + first!.pass * 3, finished(first!)),
  });
  draw.text({
    content: "wgpu",
    font_family: fonts.mono,
    font_size: 22,
    position: [target.x, target.y + 500],
    color: palette.muted,
    opacity: visible,
  });
}
