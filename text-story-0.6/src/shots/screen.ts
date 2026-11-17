import { nodes as n, type Num } from "@lumiscia/lumen-shared";

import type { Layer } from "../components/bubble.js";
import { field, header } from "../components/chrome.js";
import { thread, type Thread } from "../components/thread.js";
import type { Story } from "../story.js";
import { H, UI, W } from "../theme.js";

export interface Screen {
  readonly layer: Layer;
  readonly settled: Thread["settled"];
}

/** The whole chat screen, full frame, with `corner` rounding it once it is a card. */
export function screen(story: Story, corner: Num): Screen {
  const messages = thread(story);
  const layer = n.raster_multimerge({
    layers: [
      n.shape({
        geometry_kind: "rectangle",
        width: W,
        height: H,
        border_radius: corner,
        fill_paint: UI.screen,
      }),
      messages.layer,
      ...header(story.contact, story.initial, corner),
      ...field(),
    ],
  });
  return { layer, settled: messages.settled };
}
