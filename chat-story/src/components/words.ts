import { instance, nodes as n, vec2, when, type NodeValue, type Num } from "@lumiscia/lumen-sdk";
import { sum } from "../lib/num.js";
import { PASSES, TEXT_MAX, TEXT_SIZE } from "../metrics.js";
import { pop } from "../motion.js";
import type { PlacedMessage, Thread } from "../thread.js";
import { FONT, INK } from "../theme.js";

type Drawing = NodeValue<"drawing">;

/**
 * A message's words in every pass of the story on screen, `period` apart. In the loop's own pass,
 * the last copy, they pop out of the bubble's tail corner with it.
 */
function wordsOf({ message, side, bubble, words }: PlacedMessage, period: Num): Drawing[] {
  if (message.text === undefined || words === undefined) return [];
  const glyphs = n.text_2d({
    content: message.text,
    font_family: FONT,
    font_size: TEXT_SIZE,
    max_width: TEXT_MAX,
    position: vec2(words.x, words.y),
  });
  const grow = when(instance.eq(PASSES - 1), pop(message.at), 1);
  const tail = vec2(
    side > 0 ? sum(bubble.x, bubble.width) : bubble.x,
    sum(bubble.top, bubble.height),
  );
  return [
    n.instance_2d({
      drawing: n.fill_2d({ geometry: glyphs, paint: INK }),
      count: PASSES,
      position: vec2(0, instance.sub(PASSES - 1).mul(period)),
      scale: vec2(grow, grow),
      anchor: tail,
    }),
  ];
}

/** Every message's words, drawn in one pass and scrolling with the thread. */
export function words(thread: Thread): NodeValue<"raster"> {
  const drawings = thread.messages.flatMap((placed) => wordsOf(placed, thread.period));
  return n.render_2d({ drawing: n.merge_2d({ drawings, position: vec2(0, thread.offset) }) });
}
