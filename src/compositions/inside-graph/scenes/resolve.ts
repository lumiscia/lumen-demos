import { palette } from "../../../shared/design/palette.js";
import { disappear, expression, move, sum } from "../clock.js";
import { artwork } from "../frame/artwork.js";
import { label } from "../graph/drawing.js";
import type { Drawing } from "../graph/drawing.js";

export function resolve(draw: Drawing): void {
  draw.background(palette.ink);
  for (let index = 0; index < 5; index++) {
    artwork(
      draw,
      {
        x: expression(`${index * 470 - 520} - time * 210`),
        y: 410 + index * 22,
        scale: 0.44,
      },
      { opacity: disappear(1, 2.5) },
    );
  }
  const scale = sum(move(0.38, 2.1, 0.8, 4), move(0, -0.1, 4, 9.5));
  artwork(
    draw,
    {
      x: sum(move(750, -48, 0.8, 4), move(0, 48, 4, 9.5)),
      y: sum(move(380, -27, 0.8, 4), move(0, 27, 4, 9.5)),
      scale,
    },
    {
      wordOffset: move(-50, 0, 1.5, 4.3),
      squareOffset: move(110, 0, 1.1, 4.3),
    },
  );
  label(draw, "One composition. Every frame.", 110, 945, palette.paper, disappear(2, 3));
}
