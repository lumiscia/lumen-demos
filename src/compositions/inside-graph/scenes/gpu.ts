import { fonts, palette } from "../../../shared/design/palette.js";
import { appear, disappear, expression, move, product, sum, vector } from "../clock.js";
import { artwork } from "../frame/artwork.js";
import { heading, label, pulse } from "../graph/drawing.js";
import type { Drawing } from "../graph/drawing.js";

export function gpu(draw: Drawing): void {
  draw.background("#171b19");
  heading(draw, "From passes", "to pixels.", palette.paper);
  const pan = sum(expression("-36 * time"), move(0, -2200, 8.4, 10.6));
  const scale = sum(
    move(0.22, 0.87, 0, 1.6, "out_expo"),
    move(0, 0.58, 2.2, 3.1),
    move(0, -0.58, 3.3, 4.7),
    move(0, 0.83, 5.4, 6.9),
    move(0, 3.2, 8.4, 10.6),
  );

  for (let index = 0; index < 7; index++) {
    const y = 440 + index * 73;
    draw.line(
      [
        [0, y + 180],
        [780, y],
        [1920, y - 90],
      ],
      "#495443",
      1,
      appear(0.1, 1.4),
    );
  }
  for (let index = 0; index < 6; index++) {
    pulse(
      draw,
      expression(`-120 + mod(time * ${510 + index * 30} + ${index * 320}, 2050)`),
      expression(`${650 + index * 38} - mod(time * 34, 160)`),
      palette.lime,
      12,
    );
  }
  label(draw, "bind", sum(160, product(pan, 0.2)), 520, palette.lime);
  label(draw, "dispatch", sum(390, product(pan, 0.3)), 645, palette.lime);
  label(draw, "submit", sum(650, product(pan, 0.4)), 770, palette.lime);
  const frame = {
    x: sum(905, pan, move(0, -420, 2.2, 3.1), move(0, 420, 3.3, 4.7), move(0, -600, 5.4, 6.9)),
    y: sum(
      400,
      move(100, 0, 0, 2.4),
      expression("-5 * time"),
      move(0, -190, 2.2, 3.1),
      move(0, 190, 3.3, 4.7),
      move(0, -370, 5.4, 6.9),
    ),
    scale,
  };
  artwork(draw, frame);

  for (let index = 0; index < 10; index++) {
    draw.shape({
      width: 1,
      height: product(540, scale),
      position: vector(sum(frame.x, product(index * 96, scale)), frame.y),
      fill_paint: palette.ink,
      opacity: product(0.16, product(appear(1, 2.4), disappear(6.3, 7.3))),
    });
  }
  for (let index = 0; index < 6; index++) {
    draw.shape({
      width: product(960, scale),
      height: 1,
      position: vector(frame.x, sum(frame.y, product(index * 90, scale))),
      fill_paint: palette.ink,
      opacity: product(0.16, product(appear(1, 2.4), disappear(6.3, 7.3))),
    });
  }
  draw.shape({
    width: 5,
    height: product(540, scale),
    position: vector(sum(frame.x, product(move(0, 960, 2, 7.3), scale)), frame.y),
    fill_paint: palette.lime,
    motion_blur: 180,
    opacity: product(appear(1.2, 1.7), disappear(7.3, 7.8)),
  });
  draw.text({
    content: "wgpu",
    font_family: fonts.sans,
    font_size: 156,
    font_weight: 600,
    position: vector(sum(108, move(-700, 0, 0, 1, "out_expo"), move(0, -1400, 8, 9)), 830),
    color: palette.lime,
    opacity: disappear(8, 9),
  });
}
