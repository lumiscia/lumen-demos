import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { stack, type Raster } from "../lib/draw.js";
import { CRATE, EQUATION, rankedX, stackY } from "../layout.js";
import { ANSWER, PLACES, WINNERS, countOf, type Place } from "../puzzle.js";
import { MUTED, NUMBER_STYLE, W, WHITE, faces } from "../theme.js";
import { SIDES } from "../timing.js";

const FLY = 22;

/** The line, character by character in a monospaced face, so each token's place is known. */
const [a, b, c] = WINNERS;
const LINE = `${a} × ${b} × ${c} = ${ANSWER}`;
const ADVANCE = EQUATION.size * EQUATION.advance;
const LEFT = W / 2 - (LINE.length * ADVANCE) / 2;

/** Where the `n`th space-separated token of the line starts, and its middle. */
const tokens = LINE.split(" ");
const start = (index: number): number =>
  index === 0 ? 0 : tokens.slice(0, index).join(" ").length + 1;
const middle = (index: number): number =>
  LEFT + (start(index) + (tokens[index]?.length ?? 0) / 2) * ADVANCE;

/** Winner `k` lifting off the top crate of its stack into its place in the line. */
function factor(k: Place): Raster {
  const id = WINNERS[k];
  const { at } = SIDES[k];
  return n.text({
    ...NUMBER_STYLE,
    content: String(id),
    font_size: e.tween(CRATE.label, EQUATION.size, at, FLY, "in_out_cubic"),
    color: faces(id).front,
    position: e.vec2(
      e.tween(rankedX(id), middle(k * 2), at, FLY, "in_out_cubic"),
      e.tween(stackY(countOf(id) - 0.5), EQUATION.y, at, FLY, "in_out_cubic"),
    ),
    opacity: e.when(e.frame.gte(at), 1, 0),
  });
}

/** The operator at token `index`, rising into place at frame `at`. */
function operator(index: number, at: number): Raster {
  return n.text({
    ...NUMBER_STYLE,
    content: e.literal(tokens[index] ?? ""),
    font_size: EQUATION.size,
    color: MUTED,
    position: e.vec2(middle(index), e.tween(EQUATION.y + 24, EQUATION.y, at, 12, "out_cubic")),
    opacity: e.tween(0, 1, at, 8),
  });
}

/** The running product, counting up with the box: the first side, then the face, then the volume. */
function product(): Raster {
  const value = e
    .tween(a, a * b, SIDES[1].at, SIDES[1].frames, "in_out_cubic")
    .add(e.tween(0, ANSWER - a * b, SIDES[2].at, SIDES[2].frames, "in_out_cubic"));
  return n.text({
    ...NUMBER_STYLE,
    content: e.format(e.round(value), 0),
    font_size: EQUATION.size,
    color: WHITE,
    alignment_horizontal: "left",
    position: [LEFT + start(tokens.length - 1) * ADVANCE, EQUATION.y],
    opacity: e.tween(0, 1, SIDES[1].at, 6),
  });
}

/** 57 × 43 × 76 = 186276, built as the box grows. */
export function equation(): Raster {
  return stack(
    ...PLACES.map(factor),
    operator(1, SIDES[1].at + 8),
    operator(3, SIDES[2].at + 8),
    operator(5, SIDES[1].at),
    product(),
  );
}
