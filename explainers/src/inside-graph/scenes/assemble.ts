import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { rect, type Drawing } from "../../lib/draw.js";
import { plus } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { block, imprint, paper, sheet, square, words } from "../components/artwork.js";
import { hero, icon, iconSquare, preview } from "../lib/layout.js";
import { along } from "../lib/motion.js";
import { blend, offset } from "../lib/pose.js";
import { beats } from "../timing.js";

const half = square.size / 2;
const home = [hero.x + square.x + half, hero.y + square.y + half] as const;

/** The square drops in, the frame unfolds out of it, then the frame comes apart into graph parts. */
export function assemble(): Drawing[] {
  const visible = between(0, e.sec(beats.land));
  const opening = e.tween(0, 1, e.sec(0.35), e.sec(0.8), "out_back");
  const lerp = (from: number, to: number) => opening.mul(to - from).add(from);
  const frame = {
    x: lerp(home[0] - half, hero.x),
    y: lerp(home[1] - half, hero.y),
    width: lerp(square.size, sheet.width),
    height: lerp(square.size, sheet.height),
  };
  const unfolded = between(0, e.sec(1.2));
  const nudge = (by: number) => e.tween(0, by, e.sec(beats.explode), e.sec(0.3), "out_cubic");
  const parting = (delay: number) =>
    e.tween(
      0,
      1,
      e.sec(beats.explode + delay),
      e.sec(beats.land - beats.explode - delay),
      "in_out_cubic",
    );
  const printed = blend(offset(hero, nudge(40), 0), preview, parting(0.3));
  const lifted = offset(hero, nudge(-36), nudge(-28));
  const route = along(
    [home, [home[0] + 90, home[1] - 140], iconSquare("shape")],
    beats.explode,
    beats.land,
  );
  const dropping = e.tween(-300, home[1], 0, e.sec(0.6), "out_back");
  return [
    rect(
      {
        position: e.vec2(frame.x.add(14), frame.y.add(14)),
        width: frame.width,
        height: frame.height,
      },
      { fill: palette.ink, opacity: unfolded },
    ),
    rect(
      { position: e.vec2(frame.x, frame.y), width: frame.width, height: frame.height },
      { fill: palette.paper, stroke: palette.ink, width: 2, opacity: unfolded },
    ),
    paper(printed, between(e.sec(1.2), e.sec(beats.land + 0.1))),
    imprint(printed, {
      opacity: between(e.sec(1.0), e.sec(beats.land + 0.1)),
      reveal: e.tween(0, 1, e.sec(1.0), e.sec(0.6), "out_cubic"),
    }),
    words(blend(lifted, icon("text"), parting(0.25)), {
      opacity: visible.mul(e.tween(0, 1, e.sec(0.7), e.sec(0.2), "out_cubic")),
      shift: e.tween(300, 0, e.sec(0.7), e.sec(0.7), "out_expo"),
    }),
    block(
      route.x,
      plus(dropping, -home[1], route.y),
      e.tween(
        square.size,
        square.size * 0.1,
        e.sec(beats.explode + 0.2),
        e.sec(beats.land - beats.explode - 0.2),
        "in_out_cubic",
      ),
      { opacity: visible },
    ),
  ];
}
