import {
  ease,
  format,
  frame,
  literal,
  nodes as n,
  round,
  tween,
  vec2,
  when,
} from "@lumiscia/lumen-sdk";

import { stack, type Raster } from "../lib/draw.js";
import { CRATE, EQUATION, STACKS, rankedX } from "../layout.js";
import { ANSWER, WINNERS, countOf } from "../puzzle.js";
import { MONO, MUTED, W, WHITE, faces } from "../theme.js";
import { BUILD } from "../timing.js";

const FLY = 22;

/** The line's tokens with the character each starts at; monospaced, so that fixes its place. */
const tokens = [...WINNERS.flatMap((id, k) => (k === 0 ? [String(id)] : ["×", String(id)])), "="]
  .concat(String(ANSWER))
  .reduce<{ text: string; first: number }[]>((placed, text) => {
    const last = placed.at(-1);
    return [...placed, { text, first: last ? last.first + last.text.length + 1 : 0 }];
  }, []);
const length = tokens.reduce((total, token) => total + token.text.length + 1, -1);
const advance = EQUATION.size * EQUATION.advance;
const left = W / 2 - (length * advance) / 2;
const centre = ({ text, first }: { text: string; first: number }): number =>
  left + (first + text.length / 2) * advance;
const token = (i: number) => tokens[i] ?? { text: "", first: 0 };

const textStyle = {
  font_family: MONO,
  font_weight: 600,
  alignment_horizontal: "center",
  alignment_vertical: "middle",
} as const;

/** Winner `k` lifting off the top crate of its stack into its place in the line. */
function factor(k: number): Raster {
  const id = WINNERS[k] ?? 0;
  const at = BUILD.sides[k] ?? 0;
  const place = token(k * 2);
  const top = STACKS.base - (countOf(id) - 0.5) * CRATE.size;
  return n.text({
    ...textStyle,
    content: place.text,
    font_size: tween(CRATE.label, EQUATION.size, at, FLY, ease.inOutCubic),
    color: faces(id).front,
    position: vec2(
      tween(rankedX(id), centre(place), at, FLY, ease.inOutCubic),
      tween(top, EQUATION.y, at, FLY, ease.inOutCubic),
    ),
    opacity: when(frame.gte(at), 1, 0),
  });
}

/** An operator rising into place at frame `at`. */
function operator(i: number, at: number): Raster {
  const place = token(i);
  return n.text({
    ...textStyle,
    content: literal(place.text),
    font_size: EQUATION.size,
    color: MUTED,
    position: vec2(centre(place), tween(EQUATION.y + 24, EQUATION.y, at, 12, ease.outCubic)),
    opacity: tween(0, 1, at, 8),
  });
}

/** The running product, counting up with the box: the first side, then the face, then the volume. */
function product(): Raster {
  const [a = 0, b = 0, c = 0] = WINNERS;
  const [, second = 0, third = 0] = BUILD.sides;
  const [, f2 = 1, f3 = 1] = BUILD.frames;
  const value = tween(a, a * b, second, f2, ease.inOutCubic).add(
    tween(0, a * b * c - a * b, third, f3, ease.inOutCubic),
  );
  return n.text({
    ...textStyle,
    content: format(round(value), 0),
    font_size: EQUATION.size,
    color: WHITE,
    alignment_horizontal: "left",
    position: [left + token(tokens.length - 1).first * advance, EQUATION.y],
    opacity: tween(0, 1, second, 6),
  });
}

/** 57 × 43 × 76 = 186276, built as the box grows. */
export function equation(): Raster {
  return stack(
    ...WINNERS.map((_, k) => factor(k)),
    operator(1, BUILD.sides[1] + 8),
    operator(3, BUILD.sides[2] + 8),
    operator(5, BUILD.sides[1]),
    product(),
  );
}
