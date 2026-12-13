import { expressions as e } from "@lumiscia/lumen-shared";

import { cells } from "../components/cells.js";
import { FRAGMENT, HELD, PIVOT, X, Y, claimOnPage } from "../components/claim.js";
import { black, pick, show, stack } from "../components/layers.js";
import { move } from "../components/motion.js";
import { lamp, picture } from "../components/picture.js";
import { screen } from "../components/screen.js";
import { morph } from "../lib/forms.js";
import { count, flag, pulse, stepped, steps } from "../lib/signals.js";
import { offsetAt, offsetOf } from "../lib/source.js";
import { H, LARGE, MEDIUM, SMALL, W } from "../theme.js";
import { beat, hitFrames } from "../track.js";
import type { Shot } from "./shot.js";

/** Inside the file: its text runs past in the film's colours until one string of it is left. */
export const page: Shot = {
  name: "page",
  sixteenths: 16,
  build(t, source) {
    const light = stack(
      lamp(4, 0.7),
      picture({
        cx: W / 2,
        cy: H / 2,
        form: morph([3, 6, 2], 22, 8),
        scale: 2.3,
        rotation: e.frame.mul(1.6),
        echoes: 6,
        flow: 0.04,
      }),
    );
    const seen = beat(t, 11);
    const alone = beat(t, 12);
    const views = [
      cells(light, {
        source,
        size: SMALL,
        offset: offsetOf(source, '"type":"fractal_noise"'),
        scroll: e.vec2(0, e.floor(e.frame.mul(14))),
      }),
      cells(light, {
        source,
        size: LARGE,
        offset: offsetOf(source, '"type":"path_2d"'),
        scroll: e.vec2(e.floor(e.frame.mul(38)), 0),
        gain: 1.7,
      }),
      cells(light, {
        source,
        size: MEDIUM,
        offset: offsetOf(source, '"type":"color_grade"'),
        scroll: e.vec2(0, e.floor(e.frame.mul(24))),
        gain: 1.3,
      }),
      cells(light, {
        source,
        size: SMALL,
        offset: offsetAt(source, FRAGMENT, X, Y, SMALL),
        gain: 1.4,
        drop: e.tween(0, 1, alone, t.frames - alone - 4),
        seed: stepped(2),
      }),
    ];
    const mirrors = steps([0, beat(t, 8), beat(t, 9), seen], [1, 2, 3, 1]);
    const back = screen(stack(black(), pick(count([beat(t, 4), beat(t, 8), seen]), ...views)), {
      tile: e.vec2(mirrors, mirrors),
      block: [192, 54],
      mosh: pulse([beat(t, 4), beat(t, 9)], 3, 0.25),
      melt: pulse([beat(t, 9)], 8, 0.5),
      split: pulse(hitFrames(t, 4), 4, 10),
      scan: 0.1,
      seed: stepped(2),
    });

    // The string is left where the next shot stands its letters up.
    const kept = show(
      move(claimOnPage(), {
        pivot: PIVOT,
        scale: e.tween(1, HELD.scale, alone, t.frames - alone, "in_out_cubic"),
        y: e.tween(0, HELD.y + HELD.size / 2 - PIVOT[1], alone, t.frames - alone, "in_out_cubic"),
      }),
      flag(e.frame.gte(seen)),
    );
    return stack(back, kept);
  },
};
