import {
  ease,
  frame,
  hex,
  nodes as n,
  tween,
  vec2,
  when,
  type Expr,
  type TextSpan,
} from "@lumiscia/lumen-shared";

import type { Box, Layer } from "./format.js";
import {
  CAPTION,
  DISPLAY,
  HIDE_AT,
  INK,
  MONO,
  MUTED,
  SANS,
  SERIF,
  SHOW_AT,
  WHITE,
} from "./theme.js";

/** Fades a format's overlays in after it lands and out before it leaves. */
const shown = (lag: number): Expr<number> =>
  tween(0, 1, SHOW_AT + lag, 12, ease.outCubic).sub(tween(0, 1, HIDE_AT, 10, ease.inCubic));

const rise = (lag: number, by: number): Expr<number> =>
  tween(by, 0, SHOW_AT + lag, 18, ease.outExpo);

const stack = (...layers: Layer[]): Layer => n.raster_multimerge({ layers });

/** The format's name under its box. */
export function label(box: Box, text: string, lag: number): Layer {
  return n.text({
    content: text,
    font_family: MONO,
    font_size: 30,
    color: MUTED,
    position: [box.x, box.y + box.h + 22],
    opacity: shown(lag),
  });
}

interface Word {
  readonly text: string;
  readonly at: number;
}

/** Caption lines, two words at a time, each word lit while it is the one being said. */
const LINES: readonly (readonly Word[])[] = [
  [
    { text: "the", at: 68 },
    { text: "city", at: 76 },
  ],
  [
    { text: "never", at: 92 },
    { text: "sleeps", at: 102 },
  ],
  [
    { text: "it", at: 120 },
    { text: "just", at: 126 },
  ],
  [
    { text: "changes", at: 142 },
    { text: "shifts", at: 156 },
  ],
];
const CAPTIONS_END = 186;

function captionLine(box: Box, words: readonly Word[], end: number, fade: Expr<number>): Layer {
  const start = words[0]!.at;
  const content: TextSpan[] = words.map((word, i) => ({
    text: i === words.length - 1 ? word.text : `${word.text} `,
    color: when(frame.gte(word.at), hex(CAPTION), hex(WHITE)).toString(),
  }));
  const pop = tween(0.82, 1, start, 6, ease.outBack);
  return n.text({
    content,
    font_family: DISPLAY,
    font_size: 60,
    text_transform: "uppercase",
    alignment_horizontal: "center",
    color: WHITE,
    stroke: { paint: INK, width: 7 },
    max_width: box.w - 40,
    position: [box.x + 20, box.y + box.h * 0.64],
    anchor: [(box.w - 40) / 2, 36],
    scale: vec2(pop, pop),
    opacity: when(frame.gte(start).and(frame.lt(end)), fade, 0),
  });
}

/** Reels: a progress bar, the account, and word-by-word captions. */
export function reels(box: Box, lag: number): Layer {
  const fade = shown(lag);
  const inset = 18;
  const track = box.w - inset * 2;
  const lines = LINES.map((words, i) =>
    captionLine(box, words, LINES[i + 1]?.[0]?.at ?? CAPTIONS_END, fade),
  );
  return stack(
    n.shape({
      geometry_kind: "rectangle",
      position: [box.x + inset, box.y + inset],
      width: track,
      height: 4,
      border_radius: 2,
      fill_paint: "#FFFFFF59",
      opacity: fade,
    }),
    n.shape({
      geometry_kind: "rectangle",
      position: [box.x + inset, box.y + inset],
      width: tween(0, track, SHOW_AT + lag, HIDE_AT - SHOW_AT - lag),
      height: 4,
      border_radius: 2,
      fill_paint: WHITE,
      opacity: fade,
    }),
    n.shape({
      geometry_kind: "ellipse",
      position: [box.x + inset, box.y + 38],
      width: 30,
      height: 30,
      fill_paint: CAPTION,
      opacity: fade,
    }),
    n.text({
      content: "afterhours",
      font_family: SANS,
      font_weight: 600,
      font_size: 21,
      color: WHITE,
      position: [box.x + inset + 42, box.y + 41],
      opacity: fade,
    }),
    ...lines,
  );
}

/** Feed: a shade along the bottom, the episode and the title. */
export function feed(box: Box, lag: number): Layer {
  const fade = shown(lag);
  const lift = rise(lag, 18);
  const shadeH = box.h * 0.5;
  return stack(
    n.shape({
      geometry_kind: "rectangle",
      position: [box.x, box.y + box.h - shadeH],
      width: box.w,
      height: shadeH,
      border_radius: 18,
      fill_paint: {
        type: "linear",
        start: [0.5, 0],
        end: [0.5, 1],
        stops: [
          [0, "#00000000"],
          [1, "#000000A6"],
        ],
      },
      opacity: fade,
    }),
    n.text({
      content: "EP. 04",
      font_family: MONO,
      font_size: 18,
      letter_spacing: 2,
      color: "#FFFFFFB3",
      position: vec2(box.x + 30, lift.add(box.y + box.h - 142)),
      opacity: fade,
    }),
    n.text({
      content: "after hours",
      font_family: SERIF,
      font_style: "italic",
      font_size: 76,
      color: WHITE,
      position: vec2(box.x + 28, lift.add(box.y + box.h - 104)),
      opacity: fade,
    }),
  );
}

/** YouTube: a lower third and a channel bug. */
export function youtube(box: Box, lag: number): Layer {
  const fade = shown(lag);
  const slide = tween(-28, 0, SHOW_AT + lag, 18, ease.outExpo);
  const left = box.x + 28;
  const top = box.y + box.h - 112;
  return stack(
    n.shape({
      geometry_kind: "rectangle",
      position: vec2(slide.add(left), top),
      width: 340,
      height: 80,
      border_radius: 6,
      fill_paint: WHITE,
      opacity: fade,
    }),
    n.shape({
      geometry_kind: "rectangle",
      position: vec2(slide.add(left), top),
      width: 6,
      height: 80,
      fill_paint: "#E5372B",
      opacity: fade,
    }),
    n.text({
      content: "Neon District",
      font_family: SANS,
      font_weight: 600,
      font_size: 28,
      color: INK,
      position: vec2(slide.add(left + 24), top + 11),
      opacity: fade,
    }),
    n.text({
      content: "a short by After Hours",
      font_family: SANS,
      font_size: 18,
      color: "#141414A6",
      position: vec2(slide.add(left + 24), top + 48),
      opacity: fade,
    }),
    n.text({
      content: "AH",
      font_family: MONO,
      font_weight: 600,
      font_size: 20,
      letter_spacing: 1,
      color: "#FFFFFFB3",
      position: [box.x + box.w - 56, box.y + 22],
      opacity: fade,
    }),
  );
}

/** The file name on the clip while it is the whole frame. */
export function sourceChip(): Layer {
  const hidden = tween(0, 1, 18, 10, ease.outCubic).sub(tween(0, 1, 226, 8, ease.outCubic));
  return n.text({
    content: "generated.mp4  ·  1280×720",
    font_family: MONO,
    font_size: 22,
    color: WHITE,
    highlight: { paint: "#00000080", padding: [16, 10], radius: 10 },
    position: [56, 56],
    opacity: hidden.mul(-1).add(1),
  });
}
