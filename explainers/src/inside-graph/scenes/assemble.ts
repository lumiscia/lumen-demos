import { ease, sec, tween } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { block, imprint, paper, SQUARE, words } from "../components/artwork.js";
import { shape } from "../components/ink.js";
import { hero, icon, iconSquare, preview } from "../lib/layout.js";
import { along } from "../lib/motion.js";
import { blend, offset } from "../lib/pose.js";
import { beats } from "../timing.js";

const centre = SQUARE.size / 2;
const home = [hero.x + SQUARE.x + centre, hero.y + SQUARE.y + centre] as const;

/** The square drops in, the frame unfolds out of it, then the frame comes apart into graph parts. */
export function assemble() {
  const visible = between(0, sec(beats.land));
  const opening = tween(0, 1, sec(0.35), sec(0.8), ease.outBack);
  const lerp = (from: number, to: number) => opening.mul(to - from).add(from);
  const frame = {
    x: lerp(home[0] - centre, 480),
    y: lerp(home[1] - centre, 270),
    w: lerp(SQUARE.size, 960),
    h: lerp(SQUARE.size, 540),
  };
  const nudge = (by: number) => tween(0, by, sec(beats.explode), sec(0.3), ease.outCubic);
  const leaving = tween(
    0,
    1,
    sec(beats.explode + 0.3),
    sec(beats.land - beats.explode - 0.2),
    ease.inOutCubic,
  );
  const sheet = blend(offset(hero, nudge(40), 0), preview, leaving);
  const unfolded = between(0, sec(1.2));
  const lifted = offset(hero, nudge(-36), nudge(-28));
  const toIcon = tween(
    0,
    1,
    sec(beats.explode + 0.25),
    sec(beats.land - beats.explode - 0.25),
    ease.inOutCubic,
  );
  const route = along(
    [home, [home[0] + 90, home[1] - 140], iconSquare("shape")],
    beats.explode,
    beats.land,
  );
  const dropping = tween(-300, home[1], 0, sec(0.6), ease.outBack);

  return [
    shape({
      position: point(frame.x.add(14), frame.y.add(14)),
      width: frame.w,
      height: frame.h,
      fill_paint: palette.ink,
      opacity: unfolded,
      motion_blur: 180,
    }),
    shape({
      position: point(frame.x, frame.y),
      width: frame.w,
      height: frame.h,
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 2,
      opacity: unfolded,
      motion_blur: 180,
    }),
    ...paper(sheet, between(sec(1.2), sec(beats.land + 0.1))),
    ...imprint(sheet, {
      opacity: between(sec(1.0), sec(beats.land + 0.1)),
      reveal: tween(0, 1, sec(1.0), sec(0.6), ease.outCubic),
    }),
    ...words(blend(lifted, icon("text"), toIcon), {
      opacity: visible.mul(tween(0, 1, sec(0.7), sec(0.2), ease.outCubic)),
      shift: tween(300, 0, sec(0.7), sec(0.7), ease.outExpo),
    }),
    block(
      route.x,
      plus(dropping, -home[1], route.y),
      tween(
        SQUARE.size,
        SQUARE.size * 0.1,
        sec(beats.explode + 0.2),
        sec(beats.land - beats.explode - 0.2),
        ease.inOutCubic,
      ),
      { opacity: visible },
    ),
  ];
}
