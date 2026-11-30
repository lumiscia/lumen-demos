import {
  concat,
  ease,
  floor,
  format,
  frame,
  glyph,
  max,
  min,
  mod,
  nodes as n,
  textWidth,
  tween,
  vec2,
  when,
  word,
} from "@lumiscia/lumen-shared";

import { COPY, PLAN } from "./data.js";
import { stack, type Layer } from "./ink.js";
import {
  fade,
  GOLD,
  INK,
  RESET_AT,
  SANS,
  SERIF,
  TOTAL_AT,
  YEAR_FIRST,
  YEAR_LAST,
} from "./theme.js";

const LEFT = 150;
const LINE = 128;
const TOTAL = 176;
const TOTAL_TOP = 586;

/** Frames per year while the counter runs. */
const STEP = (YEAR_LAST - YEAR_FIRST) / (PLAN.years - 1);
const year = max(1, min(PLAN.years, floor(frame.sub(YEAR_FIRST).div(STEP)).add(1)));

/** Glyphs rising into place one after another from `start`. */
function rise(start: number, by = 36, stagger = 1.1, frames = 18) {
  const at = glyph.mul(stagger).add(start);
  return {
    glyph_offset: vec2(0, tween(by, 0, at, frames, ease.outCubic)),
    glyph_opacity: tween(0, 1, at, frames * 0.5, ease.outCubic),
  };
}

const leave = (delay = 0) => tween(1, 0, RESET_AT + delay, 10, ease.inOutSine);

/** The year's number kicks up a touch each time it ticks over. */
function tick() {
  const since = mod(frame.sub(YEAR_FIRST), STEP);
  const kick = max(0, since.div(-6).add(1));
  const live = frame.gte(YEAR_FIRST + STEP).and(frame.lt(YEAR_LAST + 6));
  const size = when(live.and(word.eq(1)), kick.mul(kick).mul(0.16).add(1), 1);
  return vec2(size, size);
}

/** "$5 a day," throughout; the years counting under it; the total and its footnote at the end. */
export function copy(): Layer {
  const width = textWidth(COPY.total, TOTAL, 0, SERIF);
  const marker = concat("M 0 0 Q ", format(width.mul(0.5)), " -9 ", format(width), " 3");
  return stack(
    n.text({
      content: COPY.habit,
      font_family: SERIF,
      font_size: LINE,
      font_weight: 400,
      letter_spacing: -2,
      color: INK,
      position: [LEFT, 232],
    }),
    n.text({
      content: concat("for ", format(year), when(year.gte(2), " years.", " year.")),
      font_family: SERIF,
      font_style: "italic",
      font_size: LINE,
      font_weight: 400,
      letter_spacing: -2,
      color: INK,
      position: [LEFT, 376],
      glyph_scale: tick(),
      opacity: leave(),
      ...rise(YEAR_FIRST - 4),
    }),
    n.path({
      data: marker,
      position: [LEFT, TOTAL_TOP + TOTAL * 0.98],
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: GOLD,
      stroke_width: 34,
      trim_end: tween(0, 1, TOTAL_AT + 8, 16, ease.inOutCubic),
      opacity: leave(2),
    }),
    n.text({
      content: COPY.total,
      font_family: SERIF,
      font_size: TOTAL,
      font_weight: 500,
      letter_spacing: -4,
      color: INK,
      position: [LEFT - 6, TOTAL_TOP],
      opacity: leave(2),
      ...rise(TOTAL_AT, 60, 1.4, 20),
    }),
    n.text({
      content: COPY.footnote,
      font_family: SANS,
      font_size: 26,
      color: fade(INK, 0.6),
      position: [LEFT + 4, 846],
      opacity: leave(4),
      ...rise(TOTAL_AT + 14, 12, 0.3, 14),
    }),
  );
}
