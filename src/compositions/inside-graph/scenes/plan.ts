import { palette } from "../../../shared/design/palette.js";
import { appear, disappear, expression, move, product, sum, vector } from "../clock.js";
import { texture } from "../frame/texture.js";
import { heading, label, pulse } from "../graph/drawing.js";
import type { Drawing } from "../graph/drawing.js";

export function plan(draw: Drawing): void {
  draw.background();
  heading(draw, "Compile", "a render plan.");

  const spread = sum(
    move(0, 1, 0.7, 1.7, "out_cubic"),
    move(0, 0.45, 3.4, 4.1, "out_back"),
    move(0, -0.9, 6.7, 7.7),
  );
  const sweep = sum(
    expression("-12 * time"),
    move(0, -350, 3.4, 4.5),
    move(0, 350, 5, 5.8),
    move(0, -700, 6.8, 7.8),
    move(0, -1800, 8.3, 10.6),
  );
  const scale = sum(
    move(0.06, 0.57, 0.4, 1.7, "out_expo"),
    move(0, 0.25, 3.4, 4.5),
    move(0, -0.25, 5, 5.8),
    move(0, 0.68, 6.8, 7.8),
    move(0, 2.3, 8.3, 10.6),
  );
  const back = {
    x: sum(1010, sweep, product(-280, spread)),
    y: sum(295, product(-80, spread)),
    scale,
  };
  const middle = { x: sum(1050, sweep), y: sum(390, product(20, spread)), scale };
  const front = {
    x: sum(1090, sweep, product(280, spread)),
    y: sum(485, product(120, spread)),
    scale,
  };
  texture(draw, back, "shape");
  texture(draw, middle, "text");
  texture(draw, front, "output");

  const rows = ["shape / compute", "text / glyph atlas", "merge / compute"];
  rows.forEach((title, index) => {
    const rowY = 490 + index * 142;
    const rowX = sum(
      110,
      expression(`-${4 + index} * time`),
      move(-700, 0, 0.3 + index * 0.2, 1.4 + index * 0.2),
    );
    label(draw, title, rowX, rowY, palette.ink, disappear(8, 9));
    draw.shape({
      position: vector(rowX, rowY + 63),
      width: move(0, 490, 0.7 + index * 0.3, 2 + index * 0.3),
      height: 3,
      fill_paint: index === 0 ? palette.orange : palette.ink,
      opacity: disappear(8, 9),
    });
    pulse(draw, sum(rowX, expression(`mod(time * 240 + ${index * 70}, 480)`)), rowY + 58);
  });
  label(draw, "passes", 110, 944, palette.muted, disappear(7.5, 8.5));
  label(draw, "textures", sum(1000, sweep), 944, palette.muted, disappear(7.5, 8.5));
  label(
    draw,
    "parameter buffers",
    sum(110, expression("-4 * time")),
    372,
    palette.orange,
    appear(2.1, 2.8),
  );
  for (let index = 0; index < 8; index++) {
    draw.shape({
      width: 30 + (index % 3) * 16,
      height: 7,
      position: vector(sum(108 + index * 57, expression("-4 * time")), 425),
      fill_paint: palette.orange,
      opacity: product(appear(2.3, 3), disappear(8, 9)),
    });
  }
}
