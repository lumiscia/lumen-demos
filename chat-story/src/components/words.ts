import { expressions as e, nodes as n, type NodeValue, type Num } from "@lumiscia/lumen-shared";
import { sum } from "../lib/num.js";
import { PASSES } from "../metrics.js";
import { pop } from "../motion.js";
import type { PlacedMessage, Thread } from "../thread.js";
import { INK } from "../theme.js";

type Drawing = NodeValue<"drawing">;

/**
 * A message's words in every pass of the story on screen, `period` apart. In the loop's own pass,
 * the last copy, they pop out of the bubble's tail corner with it.
 */
function wordsOf({ message, side, bubble, words }: PlacedMessage, period: Num): Drawing[] {
  if (message.text === undefined || words === undefined) return [];
  const grow = e.when(e.instance.eq(PASSES - 1), pop(message.at), 1);
  const tail = e.vec2(
    side > 0 ? sum(bubble.x, bubble.width) : bubble.x,
    sum(bubble.top, bubble.height),
  );
  return [
    n.instance_2d({
      drawing: n.merge_2d({
        position: e.vec2(words.x, words.y),
        drawings: [n.fill_2d({ geometry: words.glyphs, paint: INK })],
      }),
      count: PASSES,
      position: e.vec2(0, e.instance.sub(PASSES - 1).mul(period)),
      scale: e.vec2(grow, grow),
      anchor: tail,
    }),
  ];
}

/** Every message's words, drawn in one pass and scrolling with the thread. */
export function words(thread: Thread): NodeValue<"raster"> {
  const drawings = thread.messages.flatMap((placed) => wordsOf(placed, thread.period));
  return n.render_2d({ drawing: n.merge_2d({ drawings, position: e.vec2(0, thread.offset) }) });
}
