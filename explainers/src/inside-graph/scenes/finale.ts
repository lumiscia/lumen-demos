import { ease, sec, tween } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { block, imprint, SQUARE, square, words } from "../components/artwork.js";
import { path, shape, text } from "../components/ink.js";
import {
  playbackPulse,
  playbackStream,
  playbackTime,
  streamEnd,
} from "../components/playback-stream.js";
import { hero } from "../lib/layout.js";
import type { Pose } from "../lib/pose.js";
import { beats, FRAME_COUNT } from "../timing.js";

const SMALL = { x: 720, y: 405, width: 480, height: 270 } as const;
const centre = SQUARE.size / 2;
const BIG = { x: SQUARE.x * 2, y: SQUARE.y * 2, size: SQUARE.size * 2 } as const;
const unfolding = tween(0, 1, sec(beats.unfold), sec(1), ease.inOutCubic);

/** The file card unfolds into the playing film, then folds back into the square. */
function sheet() {
  const fold = tween(0, 1, sec(beats.collapse + 1), sec(1.1), ease.inOutBack);
  const track = (small: number, full: number, folded: number) =>
    unfolding
      .mul(full - small)
      .add(fold.mul(folded - full))
      .add(small);
  return {
    x: track(SMALL.x, 0, BIG.x),
    y: track(SMALL.y, 0, BIG.y),
    width: track(SMALL.width, 1920, BIG.size),
    height: track(SMALL.height, 1080, BIG.size),
    edge: tween(1, 0, sec(beats.unfold + 0.35), sec(0.65), ease.inCubic).add(
      tween(0, 1, sec(beats.collapse + 1), sec(0.4), ease.outCubic),
    ),
  };
}

export function fileCard() {
  const card = sheet();
  const pop = tween(0, 1, sec(beats.file + 0.6), sec(0.5), ease.outBack);
  const visible = between(sec(beats.file + 0.6), sec(beats.collapse + 2.2));
  const frame = {
    width: card.width,
    height: card.height,
    anchor: point(card.width.mul(0.5), card.height.mul(0.5)),
    scale: point(pop, pop),
    motion_blur: 180,
  } as const;
  const label = between(sec(beats.file + 0.9), sec(beats.unfold + 0.3))
    .mul(tween(0, 1, sec(beats.file + 0.9), sec(0.3), ease.outCubic))
    .mul(tween(1, 0, sec(beats.unfold), sec(0.3), ease.inCubic));
  return [
    shape({
      ...frame,
      position: point(card.x.add(14), card.y.add(14)),
      fill_paint: palette.ink,
      opacity: visible.mul(card.edge),
    }),
    shape({
      ...frame,
      position: point(card.x, card.y),
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: card.edge.mul(2),
      opacity: visible,
    }),
    path({
      data: "M 0 0 L 56 56 L 0 56 Z",
      position: [SMALL.x + SMALL.width - 56, SMALL.y],
      fill_enabled: true,
      fill_paint: palette.ink,
      stroke_enabled: false,
      opacity: label,
    }),
    text({
      content: ".mp4",
      font_family: fonts.mono,
      font_size: 28,
      position: [SMALL.x + 28, SMALL.y + 24],
      opacity: label,
    }),
  ];
}

/** A timeline along the bottom edge, ticking off each frame as it plays. */
function scrubber() {
  const ending = tween(1, 0, sec(beats.collapse), sec(0.4), ease.inCubic);
  return [
    shape({
      position: [0, 1068],
      width: tween(0, 1920, sec(beats.play), sec(streamEnd - beats.play), ease.linear),
      height: 6,
      fill_paint: palette.ink,
      opacity: between(sec(beats.play), sec(beats.collapse + 0.4)).mul(ending),
    }),
    ...Array.from({ length: FRAME_COUNT }, (_, index) => {
      const tall = index % 5 === 0;
      return shape({
        position: [index * 120 + 4, tall ? 1040 : 1052],
        width: 6,
        height: tall ? 28 : 16,
        fill_paint: tall ? palette.orange : palette.ink,
        opacity: between(sec(playbackTime(index)), sec(beats.collapse + 0.4)).mul(ending),
      });
    }),
  ];
}

/** The encoded film plays full frame; then everything folds back into the square that started it. */
export function playback() {
  const playing = between(sec(beats.unfold + 0.35), sec(beats.collapse + 2.2));
  // The artwork rides the card as it unfolds, then holds full frame while the card folds away.
  const view: Pose = {
    x: unfolding.oneMinus().mul(SMALL.x),
    y: unfolding.oneMinus().mul(SMALL.y),
    scale: unfolding.mul(2 - SMALL.width / 960).add(SMALL.width / 960),
  };
  const home = { x: hero.x + SQUARE.x + centre, y: hero.y + SQUARE.y + centre };
  const returning = tween(
    0,
    1,
    sec(beats.collapse + 2.1),
    sec(beats.rest - beats.collapse - 2.1),
    ease.inOutCubic,
  );
  return [
    ...words(view, {
      opacity: playing
        .mul(tween(0, 1, sec(beats.unfold + 0.35), sec(0.65), ease.outCubic))
        .mul(tween(1, 0, sec(beats.collapse + 0.3), sec(0.7), ease.inCubic)),
      shift: tween(-80, 0, sec(beats.unfold + 0.35), sec(0.5), ease.outCubic).add(
        tween(0, 560, sec(beats.collapse + 0.3), sec(0.8), ease.inCubic),
      ),
    }),
    ...imprint(view, {
      opacity: playing,
      reveal: tween(0, 1, sec(beats.unfold + 0.9), sec(0.6), ease.outCubic).mul(
        tween(1, 0, sec(beats.collapse), sec(0.5), ease.inOutCubic),
      ),
    }),
    square(view, {
      opacity: between(sec(beats.unfold + 0.35), sec(beats.collapse + 2.1)),
      grow: times(tween(0, 1, sec(beats.unfold + 0.35), sec(0.5), ease.outBack), playbackPulse()),
    }),
    block(
      returning.mul(home.x - BIG.x - BIG.size / 2).add(BIG.x + BIG.size / 2),
      plus(
        returning.mul(home.y - BIG.y - BIG.size / 2),
        tween(0, -300 - home.y, sec(beats.lift), sec(60 - beats.lift), ease.inBack),
        BIG.y + BIG.size / 2,
      ),
      returning.mul(-SQUARE.size).add(BIG.size),
      { opacity: between(sec(beats.collapse + 2.1), sec(60.1)) },
    ),
    ...scrubber(),
    ...playbackStream(),
  ];
}
