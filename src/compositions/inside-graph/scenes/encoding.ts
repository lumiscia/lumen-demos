import { fonts, palette } from "../../../shared/design/palette.js";
import { appear, disappear, expression, move, product, sum, vector } from "../clock.js";
import { artwork } from "../frame/artwork.js";
import { tickStrip } from "../frame/texture.js";
import { heading, label } from "../graph/drawing.js";
import type { Drawing } from "../graph/drawing.js";

export function encoding(draw: Drawing): void {
  draw.background();
  heading(draw, "Frames become", "a film.");
  const exit = move(0, -2100, 8.4, 10.6);
  tickStrip(draw, 420, expression("mod(time * 520, 1920)"));
  tickStrip(draw, 804, expression("mod(time * 520 + 900, 1920)"));

  for (let index = 0; index < 7; index++) {
    const x = sum(expression(`-500 + mod(time * 390 + ${index * 385}, 2695)`), exit);
    artwork(draw, {
      x,
      y: expression(`493 + 18 * sin(time * 0.65 + ${index * 0.3})`),
      scale: 0.34,
    });
  }

  const blockX = sum(
    move(1900, 1170, 0, 1.5, "out_expo"),
    expression("-6 * time"),
    move(0, -320, 3, 4.1),
    move(0, 250, 5.2, 6.4),
    exit,
  );
  draw.shape({
    width: 800,
    height: 800,
    position: vector(sum(blockX, 70), 250),
    rotation: -7,
    fill_paint: palette.orange,
    motion_blur: 180,
  });
  draw.shape({
    width: 900,
    height: 312,
    position: vector(sum(blockX, 260), 442),
    fill_paint: palette.paper,
  });
  draw.text({
    content: "FFmpeg",
    font_size: 118,
    font_weight: 600,
    position: vector(sum(blockX, 100), 294),
  });
  label(draw, "libx264", sum(blockX, 150), 864);
  label(
    draw,
    "readback → RGBA frames",
    sum(110, expression("-3 * time"), exit),
    864,
    palette.ink,
    disappear(8.5, 9.3),
  );
  label(draw, "native export", sum(110, exit), 366, palette.muted, disappear(8.5, 9.3));

  for (let index = 0; index < 8; index++) {
    draw.shape({
      width: 30 + (index % 3) * 18,
      height: 34,
      position: vector(
        sum(blockX, 350, expression(`mod(time * 280 + ${index * 70}, 600)`)),
        548 + (index % 3) * 53,
      ),
      fill_paint: palette.ink,
      opacity: appear(1, 1.8),
      motion_blur: 180,
    });
  }
  draw.text({
    content: ".mp4",
    font_family: fonts.mono,
    font_size: 56,
    position: vector(sum(blockX, 540), 766),
    opacity: appear(1.6, 2.1),
  });

  draw.shape({
    width: product(move(0, 1, 7.8, 10.6), 2600),
    height: 28,
    position: vector(sum(-500, exit), 960),
    rotation: -12,
    fill_paint: palette.ink,
    motion_blur: 180,
  });
}
