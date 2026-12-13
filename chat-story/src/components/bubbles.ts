import { expressions as e, type NodeValue, type Num } from "@lumiscia/lumen-shared";
import { pop } from "../motion.js";
import { bubblesShader, type BubbleStyle } from "../shaders/bubbles.js";
import type { Box, Thread } from "../thread.js";

type Raster = NodeValue<"raster">;

interface Bubble extends BubbleStyle {
  readonly box: Box;
  /** How far it has popped out of its tail corner in the loop's own pass. */
  readonly grow: Num;
}

/** Every message's bubble, and the typing bubble before it, popping in on their frames. */
function bubblesOf(thread: Thread): Bubble[] {
  return thread.messages.flatMap(({ message, side, bubble, typing }): Bubble[] => {
    const sent: Bubble = {
      kind: message.text === undefined ? "clip" : "text",
      side,
      box: bubble,
      grow: pop(message.at),
    };
    if (typing === undefined || message.typing === undefined) return [sent];
    const typed = e.when(e.frame.lt(message.at), pop(message.typing), 0);
    return [{ kind: "typing", side, box: typing, grow: typed }, sent];
  });
}

/** The thread's bubbles drawn over `ground`, scrolling with it. */
export function bubbles(ground: Raster, thread: Thread): Raster {
  const list = bubblesOf(thread);
  const shader = bubblesShader(list);
  const values = Object.fromEntries(
    list.flatMap(({ box, grow }, i) => [
      [`rect${i}`, [box.x, box.top, box.width, box.height] as const],
      [`grow${i}`, grow],
    ]),
  );
  return {
    ...shader.node({ offset: thread.offset, period: thread.period, ...values }),
    inputs: { source: ground },
  };
}
