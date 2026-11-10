import { palette } from "../../src/shared/design/palette.js";
import { along, appear, gate, move, product, sum, vector } from "../clock.js";
import { block, imprint, paper, SQUARE, words } from "../frame/artwork.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { blend, offset } from "../graph/pose.js";
import { hero, icon, iconSquare, preview } from "../layout.js";
import { times } from "../timeline.js";

const centre = SQUARE.size / 2;
const home = [
  (hero.x as number) + SQUARE.x + centre,
  (hero.y as number) + SQUARE.y + centre,
] as const;

/** The square drops in, the frame unfolds out of it, then the frame comes apart into graph parts. */
export function assemble(draw: Drawing): void {
  const visible = gate(0, times.land);
  const opening = move(0, 1, 0.35, 1.15, "out_back");
  const lerp = (from: number, to: number) => sum(from, product(opening, to - from));
  const frame = {
    x: lerp(home[0] - centre, 480),
    y: lerp(home[1] - centre, 270),
    w: lerp(SQUARE.size, 960),
    h: lerp(SQUARE.size, 540),
  };
  const leaving = move(0, 1, times.explode + 0.3, times.land + 0.1);
  const sheet: Pose = blend(
    offset(hero, move(0, 40, times.explode, times.explode + 0.3, "out_cubic"), 0),
    preview,
    leaving,
  );
  const unfolded = gate(0, 1.2);

  draw.shape({
    position: vector(sum(frame.x, 14), sum(frame.y, 14)),
    width: frame.w,
    height: frame.h,
    fill_paint: palette.ink,
    opacity: unfolded,
    motion_blur: 180,
  });
  draw.shape({
    position: vector(frame.x, frame.y),
    width: frame.w,
    height: frame.h,
    fill_paint: palette.paper,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: 2,
    opacity: unfolded,
    motion_blur: 180,
  });
  paper(draw, sheet, gate(1.2, times.land + 0.1));
  imprint(draw, sheet, {
    opacity: gate(1.0, times.land + 0.1),
    reveal: move(0, 1, 1.0, 1.6, "out_cubic"),
  });

  const lifted = offset(
    hero,
    move(0, -36, times.explode, times.explode + 0.3, "out_cubic"),
    move(0, -28, times.explode, times.explode + 0.3, "out_cubic"),
  );
  words(draw, blend(lifted, icon("text"), move(0, 1, times.explode + 0.25, times.land)), {
    opacity: product(visible, appear(0.7, 0.9)),
    shift: move(300, 0, 0.7, 1.4, "out_expo"),
  });

  const route = along(
    [home, [home[0] + 90, home[1] - 140], iconSquare("shape")],
    times.explode,
    times.land,
  );
  const dropping = move(-300, home[1], 0, 0.6, "out_back");
  block(
    draw,
    route.x,
    sum(dropping, product(-1, home[1]), route.y),
    move(SQUARE.size, SQUARE.size * 0.1, times.explode + 0.2, times.land),
    {
      opacity: visible,
    },
  );
}
