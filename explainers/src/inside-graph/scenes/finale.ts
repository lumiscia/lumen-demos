import { ease, sec, tween, vec2 } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { path, rect, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { canvas, palette } from "../../theme.js";
import { block, heroSquare, imprint, sheet, square, words } from "../components/artwork.js";
import { label } from "../components/label.js";
import {
  playbackPulse,
  playbackStream,
  playbackTime,
  streamEnd,
} from "../components/playback-stream.js";
import { hero } from "../lib/layout.js";
import type { Pose } from "../lib/pose.js";
import { beats, frameCount, seconds } from "../timing.js";

/** The file card as it lands, and the square it folds back into. */
const file = { x: 720, y: 405, width: 480, height: 270 } as const;
const folded = { x: square.x * 2, y: square.y * 2, size: square.size * 2 } as const;
const unfolding = tween(0, 1, sec(beats.unfold), sec(1), ease.inOutCubic);

/** The file card unfolds into the playing film, then folds back into the square. */
function cardShape() {
  const fold = tween(0, 1, sec(beats.collapse + 1), sec(1.1), ease.inOutBack);
  const track = (small: number, full: number, end: number) =>
    unfolding
      .mul(full - small)
      .add(fold.mul(end - full))
      .add(small);
  return {
    x: track(file.x, 0, folded.x),
    y: track(file.y, 0, folded.y),
    width: track(file.width, canvas.width, folded.size),
    height: track(file.height, canvas.height, folded.size),
    edge: tween(1, 0, sec(beats.unfold + 0.35), sec(0.65), ease.inCubic).add(
      tween(0, 1, sec(beats.collapse + 1), sec(0.4), ease.outCubic),
    ),
  };
}

export function fileCard(): Drawing[] {
  const card = cardShape();
  const pop = tween(0, 1, sec(beats.file + 0.6), sec(0.5), ease.outBack);
  const visible = between(sec(beats.file + 0.6), sec(beats.collapse + 2.2));
  const outline = {
    width: card.width,
    height: card.height,
    anchor: vec2(card.width.mul(0.5), card.height.mul(0.5)),
    scale: vec2(pop, pop),
  };
  const named = between(sec(beats.file + 0.9), sec(beats.unfold + 0.3))
    .mul(tween(0, 1, sec(beats.file + 0.9), sec(0.3), ease.outCubic))
    .mul(tween(1, 0, sec(beats.unfold), sec(0.3), ease.inCubic));
  return [
    rect(
      { ...outline, position: vec2(card.x.add(14), card.y.add(14)) },
      { fill: palette.ink, opacity: visible.mul(card.edge) },
    ),
    rect(
      { ...outline, position: vec2(card.x, card.y) },
      { fill: palette.paper, stroke: palette.ink, width: card.edge.mul(2), opacity: visible },
    ),
    path(
      { data: "M 0 0 L 56 56 L 0 56 Z", position: [file.x + file.width - 56, file.y] },
      { fill: palette.ink, opacity: named },
    ),
    label(".mp4", file.x + 28, file.y + 24, { size: 28, opacity: named }),
  ];
}

/** A timeline along the bottom edge, ticking off each frame as it plays. */
function scrubber(): Drawing[] {
  const ending = tween(1, 0, sec(beats.collapse), sec(0.4), ease.inCubic);
  return [
    rect(
      {
        position: [0, 1068],
        width: tween(0, canvas.width, sec(beats.play), sec(streamEnd - beats.play), ease.linear),
        height: 6,
      },
      {
        fill: palette.ink,
        opacity: between(sec(beats.play), sec(beats.collapse + 0.4)).mul(ending),
      },
    ),
    ...Array.from({ length: frameCount }, (_, index) => {
      const tall = index % 5 === 0;
      return rect(
        { position: [index * 120 + 4, tall ? 1040 : 1052], width: 6, height: tall ? 28 : 16 },
        {
          fill: tall ? palette.orange : palette.ink,
          opacity: between(sec(playbackTime(index)), sec(beats.collapse + 0.4)).mul(ending),
        },
      );
    }),
  ];
}

/** The encoded film plays full frame; then everything folds back into the square that started it. */
export function playback(): Drawing[] {
  const playing = between(sec(beats.unfold + 0.35), sec(beats.collapse + 2.2));
  // The artwork rides the card as it unfolds, then holds full frame while the card folds away.
  const view: Pose = {
    x: unfolding.oneMinus().mul(file.x),
    y: unfolding.oneMinus().mul(file.y),
    scale: unfolding.mul(2 - file.width / sheet.width).add(file.width / sheet.width),
  };
  const half = square.size / 2;
  const home = { x: hero.x + square.x + half, y: hero.y + square.y + half };
  const settled = { x: folded.x + folded.size / 2, y: folded.y + folded.size / 2 };
  const returning = tween(
    0,
    1,
    sec(beats.collapse + 2.1),
    sec(beats.lift - beats.collapse - 2.1),
    ease.inOutCubic,
  );
  return [
    words(view, {
      opacity: playing
        .mul(tween(0, 1, sec(beats.unfold + 0.35), sec(0.65), ease.outCubic))
        .mul(tween(1, 0, sec(beats.collapse + 0.3), sec(0.7), ease.inCubic)),
      shift: tween(-80, 0, sec(beats.unfold + 0.35), sec(0.5), ease.outCubic).add(
        tween(0, 560, sec(beats.collapse + 0.3), sec(0.8), ease.inCubic),
      ),
    }),
    imprint(view, {
      opacity: playing,
      reveal: tween(0, 1, sec(beats.unfold + 0.9), sec(0.6), ease.outCubic).mul(
        tween(1, 0, sec(beats.collapse), sec(0.5), ease.inOutCubic),
      ),
    }),
    heroSquare(view, {
      opacity: between(sec(beats.unfold + 0.35), sec(beats.collapse + 2.1)),
      grow: times(tween(0, 1, sec(beats.unfold + 0.35), sec(0.5), ease.outBack), playbackPulse()),
    }),
    // The square settles back where the film began, then lifts away as the reel moves on.
    block(
      returning.mul(home.x - settled.x).add(settled.x),
      plus(
        returning.mul(home.y - settled.y),
        tween(0, -300 - home.y, sec(beats.lift), sec(seconds - beats.lift), ease.inBack),
        settled.y,
      ),
      returning.mul(-square.size).add(folded.size),
      { opacity: between(sec(beats.collapse + 2.1), sec(seconds + 0.1)) },
    ),
    ...scrubber(),
    ...playbackStream(),
  ];
}
