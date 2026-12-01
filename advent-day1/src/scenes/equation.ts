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
import { BARS, EQUATION, barX } from "../layout.js";
import { ANSWER, WINNERS } from "../puzzle.js";
import { ACCENT, MONO, MUTED, TEXT, W } from "../theme.js";
import { ANSWER_IN, EQUATION as AT } from "../timing.js";

const FLY = 22;
const STAGGER = 6;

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

const textStyle = {
  font_family: MONO,
  font_weight: 500,
  font_size: EQUATION.size,
  alignment_horizontal: "center",
  alignment_vertical: "middle",
} as const;

/** Winner `k` flying up from under its bar into its place in the line, growing as it goes. */
function factor(k: number): Raster {
  const id = WINNERS[k] ?? 0;
  const token = tokens[k * 2] ?? { text: "", first: 0 };
  const at = AT + k * STAGGER;
  const scale = tween(BARS.labelSize / EQUATION.size, 1, at, FLY, ease.inOutCubic);
  return n.text({
    ...textStyle,
    content: token.text,
    color: ACCENT,
    position: vec2(
      tween(barX(id), centre(token), at, FLY, ease.inOutCubic),
      tween(BARS.base + BARS.label, EQUATION.y, at, FLY, ease.inOutCubic),
    ),
    scale: vec2(scale, scale),
    opacity: when(frame.gte(at), 1, 0),
  });
}

/** Operator `j` rising into place at frame `at`. */
function operator(j: number, at: number): Raster {
  const token = tokens[j * 2 + 1] ?? { text: "", first: 0 };
  return n.text({
    ...textStyle,
    content: literal(token.text),
    color: MUTED,
    position: vec2(centre(token), tween(EQUATION.y + 24, EQUATION.y, at, 12, ease.outCubic)),
    opacity: tween(0, 1, at, 8),
  });
}

/** The product counting up into place after the equals sign. */
function product(): Raster {
  const token = tokens.at(-1) ?? { text: "", first: 0 };
  return n.text({
    ...textStyle,
    content: format(round(tween(0, ANSWER, ANSWER_IN, 30, ease.outCubic)), 0),
    color: TEXT,
    alignment_horizontal: "left",
    position: [left + token.first * advance, EQUATION.y],
    opacity: tween(0, 1, ANSWER_IN, 4),
  });
}

/** The three gold IDs multiplied out: 57 × 43 × 76 = 186276. */
export function equation(): Raster {
  const signs = WINNERS.slice(1).map((_, j) => operator(j, AT + FLY + j * STAGGER));
  return stack(
    ...WINNERS.map((_, k) => factor(k)),
    ...signs,
    operator(WINNERS.length - 1, ANSWER_IN - 8),
    product(),
  );
}
