import { fonts, palette } from "../../shared/palette.js";
import { appear, disappear, gate, move, product, sum, vector } from "../clock.js";
import type { Scalar } from "../clock.js";
import { block, imprint, SQUARE, square, words } from "../frame/artwork.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { hero } from "../layout.js";
import { FRAME_COUNT, times } from "../timeline.js";
import {
  playbackPulse,
  playbackStream,
  playbackTime,
  streamEnd,
} from "../components/playback-stream.js";

const SMALL = { x: 720, y: 405, width: 480, height: 270 } as const;
const centre = SQUARE.size / 2;
const BIG = { x: SQUARE.x * 2, y: SQUARE.y * 2, size: SQUARE.size * 2 } as const;

/** The file card unfolds into the playing film, then folds back into the square. */
function sheet() {
  const unfold = move(0, 1, times.unfold, times.unfold + 1, "in_out_cubic");
  const fold = move(0, 1, times.collapse + 1, times.collapse + 2.1, "in_out_back");
  const track = (small: number, full: number, folded: number): Scalar =>
    sum(small, product(unfold, full - small), product(fold, folded - full));
  return {
    x: track(SMALL.x, 0, BIG.x),
    y: track(SMALL.y, 0, BIG.y),
    width: track(SMALL.width, 1920, BIG.size),
    height: track(SMALL.height, 1080, BIG.size),
    edge: sum(
      disappear(times.unfold + 0.35, times.unfold + 1),
      appear(times.collapse + 1, times.collapse + 1.4),
    ),
  };
}

export function fileCard(draw: Drawing): void {
  const card = sheet();
  const pop = move(0, 1, times.file + 0.6, times.file + 1.1, "out_back");
  const visible = gate(times.file + 0.6, times.collapse + 2.2);
  const shape = {
    position: vector(card.x, card.y),
    width: card.width,
    height: card.height,
    anchor: vector(product(card.width, 0.5), product(card.height, 0.5)),
    scale: vector(pop, pop),
    motion_blur: 180,
  } as const;
  draw.shape({
    ...shape,
    position: vector(sum(card.x, 14), sum(card.y, 14)),
    fill_paint: palette.ink,
    opacity: product(visible, card.edge),
  });
  draw.shape({
    ...shape,
    fill_paint: palette.paper,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: product(2, card.edge),
    opacity: visible,
  });
  const label = product(
    gate(times.file + 0.9, times.unfold + 0.3),
    appear(times.file + 0.9, times.file + 1.2),
    disappear(times.unfold, times.unfold + 0.3),
  );
  draw.path({
    data: "M 0 0 L 56 56 L 0 56 Z",
    position: [SMALL.x + SMALL.width - 56, SMALL.y],
    fill_enabled: true,
    fill_paint: palette.ink,
    stroke_enabled: false,
    opacity: label,
  });
  draw.text({
    content: ".mp4",
    font_family: fonts.mono,
    font_size: 28,
    position: [SMALL.x + 28, SMALL.y + 24],
    opacity: label,
  });
}

/** The encoded film plays full frame; then everything folds back into the square that started it. */
export function playback(draw: Drawing): void {
  const playing = gate(times.unfold + 0.35, times.collapse + 2.2);
  // The artwork rides the card as it unfolds, then holds full frame while the card folds away.
  const opened = move(0, 1, times.unfold, times.unfold + 1, "in_out_cubic");
  const view: Pose = {
    x: product(SMALL.x, sum(1, product(-1, opened))),
    y: product(SMALL.y, sum(1, product(-1, opened))),
    scale: sum(SMALL.width / 960, product(opened, 2 - SMALL.width / 960)),
  };
  words(draw, view, {
    opacity: product(
      playing,
      appear(times.unfold + 0.35, times.unfold + 1),
      disappear(times.collapse + 0.3, times.collapse + 1),
    ),
    shift: sum(
      move(-80, 0, times.unfold + 0.35, times.unfold + 0.85, "out_cubic"),
      move(0, 560, times.collapse + 0.3, times.collapse + 1.1, "in_cubic"),
    ),
  });
  imprint(draw, view, {
    opacity: playing,
    reveal: product(
      move(0, 1, times.unfold + 0.9, times.unfold + 1.5, "out_cubic"),
      move(1, 0, times.collapse, times.collapse + 0.5),
    ),
  });
  square(draw, view, {
    opacity: gate(times.unfold + 0.35, times.collapse + 2.1),
    grow: product(
      move(0, 1, times.unfold + 0.35, times.unfold + 0.85, "out_back"),
      playbackPulse(),
    ),
  });

  const home = {
    x: (hero.x as number) + SQUARE.x + centre,
    y: (hero.y as number) + SQUARE.y + centre,
  };
  const returning = move(0, 1, times.collapse + 2.1, times.rest, "in_out_cubic");
  block(
    draw,
    sum(BIG.x + BIG.size / 2, product(returning, home.x - BIG.x - BIG.size / 2)),
    sum(
      BIG.y + BIG.size / 2,
      product(returning, home.y - BIG.y - BIG.size / 2),
      move(0, -300 - home.y, times.lift, 60, "in_back"),
    ),
    sum(BIG.size, product(returning, -SQUARE.size)),
    { opacity: gate(times.collapse + 2.1, 60.1) },
  );

  const bar = gate(times.play, times.collapse + 0.4);
  draw.shape({
    position: [0, 1068],
    width: move(0, 1920, times.play, streamEnd, "linear"),
    height: 6,
    fill_paint: palette.ink,
    opacity: product(bar, disappear(times.collapse, times.collapse + 0.4)),
  });
  for (let index = 0; index < FRAME_COUNT; index++) {
    const passes = playbackTime(index);
    const tall = index % 5 === 0;
    draw.shape({
      position: [index * 120 + 4, tall ? 1040 : 1052],
      width: 6,
      height: tall ? 28 : 16,
      fill_paint: tall ? palette.orange : palette.ink,
      opacity: product(
        gate(passes, times.collapse + 0.4),
        disappear(times.collapse, times.collapse + 0.4),
      ),
    });
  }
  playbackStream(draw);
}
