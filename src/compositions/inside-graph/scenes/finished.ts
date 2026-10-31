import type { Drawing } from "../graph/drawing.js";
import { artwork } from "../frame/artwork.js";
import { appear, disappear, expression, move, product, sum } from "../clock.js";
import { fonts } from "../../../shared/design/palette.js";
import { vector } from "../clock.js";

export function finished(draw: Drawing): void {
  draw.background();
  const scale = sum(2, move(0, -1.25, 2.2, 4.2), move(0, 0.25, 4.2, 6.8), move(0, 4, 8, 10.6));
  const x = sum(
    move(-90, 0, 0, 1.3),
    move(0, 590, 2.2, 4.2),
    move(0, -170, 4.2, 6.8),
    move(0, -3100, 8, 10.6),
  );
  const y = sum(
    move(36, 0, 0, 1.3),
    move(0, 300, 2.2, 4.2),
    move(0, -90, 4.2, 6.8),
    move(0, -950, 8, 10.6),
  );
  artwork(
    draw,
    { x, y, scale },
    {
      squareOffset: sum(move(260, 0, 0, 1.5), move(0, 90, 5, 7.4)),
      wordOffset: move(-120, 0, 0, 1.1),
    },
  );
  draw.text({
    content: "Inside",
    font_size: 122,
    position: vector(
      sum(112, move(400, 0, 2.8, 3.6), move(0, -1200, 7.3, 8.7)),
      expression("680 - 12 * time"),
    ),
    opacity: product(appear(3.2, 3.8), disappear(7.4, 8.2)),
  });
  draw.text({
    content: "the graph.",
    font_family: fonts.serif,
    font_size: 152,
    position: vector(
      sum(116, move(600, 0, 3, 3.9), move(0, -1600, 7.3, 8.7)),
      expression("815 - 16 * time"),
    ),
    opacity: product(appear(3.4, 4), disappear(7.4, 8.2)),
  });
}
