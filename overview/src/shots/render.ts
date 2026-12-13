import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { CLIMB, cells } from "../components/cells.js";
import { PX, PY, finished } from "../components/finished.js";
import { graph } from "../components/graph.js";
import { headline } from "../components/headline.js";
import { black, pick, show, stack } from "../components/layers.js";
import { move } from "../components/motion.js";
import { screen } from "../components/screen.js";
import { text } from "../components/text.js";
import { between, count, flag, stepped } from "../lib/signals.js";
import { offsetAt } from "../lib/source.js";
import { DIM, LARGE, MARGIN, MEDIUM, MONO, SMALL } from "../theme.js";
import { beat } from "../track.js";
import type { Shot } from "./shot.js";

/** The picture comes out of its own text, and stays. */
export const render: Shot = {
  name: "render",
  sixteenths: 16,
  build(t, source) {
    const subject = finished(t);
    const resolve = beat(t, 12);
    const printed = pick(
      count([beat(t, 4), beat(t, 8), beat(t, 9), resolve]),
      cells(subject, { source, size: LARGE, dots: 1 }),
      cells(subject, {
        source,
        size: MEDIUM,
        offset: offsetAt(source, '"type":"glow"', PX - 240, PY - 140, MEDIUM),
        scroll: CLIMB,
      }),
      cells(subject, {
        source,
        size: SMALL,
        offset: offsetAt(source, '"type":"glow"', PX - 300, PY - 200, SMALL),
        scroll: CLIMB,
      }),
      cells(subject, { source, size: SMALL, dots: 1 }),
      subject,
    );
    const unresolved = e.frame.lt(resolve);
    // It stutters until it resolves, then runs on every frame.
    const held = n.time_remap({ frame: e.when(unresolved, stepped(2), e.frame), source: printed });
    const back = screen(stack(black(), held), {
      block: [192, 54],
      mosh: e.when(between(beat(t, 9), resolve), 0.22, 0),
      split: e.when(unresolved, 5, 0),
      scan: e.when(unresolved, 0.12, 0),
      seed: stepped(2),
    });
    // A pulse runs down the graph to its output, which stays lit once the picture is whole.
    const reach = (node: number): number => beat(t, node * 2);
    const nodes = graph({
      lit: (node) => (node === 6 ? e.frame.gte(resolve) : between(reach(node), reach(node) + 6)),
    });
    const readout = text({
      content: "1920 × 1080   60 fps   glow radius 44",
      x: e.tween(MARGIN - 60, MARGIN, resolve + 4, 12, "out_expo"),
      baseline: 372,
      size: 30,
      family: MONO,
      color: DIM,
      opacity: e.tween(0, 1, resolve + 4, 8),
    });
    // The headline and the graph drop away and leave the picture to the shots that follow.
    const leaving = show(
      move(stack(headline("Render", "Generate"), nodes, readout), {
        y: e.tween(0, 500, t.frames - 10, 10, "in_cubic"),
        blur: 180,
      }),
      e.tween(1, 0, t.frames - 6, 6),
    );
    return screen(stack(back, leaving), { invert: flag(between(resolve, resolve + 2)) });
  },
};
