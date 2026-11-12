import { ease, floor, frame, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { cells } from "../components/cells.js";
import { black, pick, show, stack } from "../components/layers.js";
import { tracker } from "../components/marks.js";
import { move } from "../components/motion.js";
import { lamp, picture } from "../components/picture.js";
import { THESIS } from "../components/poster.js";
import { screen } from "../components/screen.js";
import { morph } from "../lib/forms.js";
import { count, flag, pulse, stepped, steps } from "../lib/signals.js";
import { offsetAt, offsetOf } from "../lib/source.js";
import { BLACK, H, LARGE, MEDIUM, MONO, SMALL, W, WHITE } from "../theme.js";
import { beat, hitFrames } from "../timing.js";
import type { Shot } from "./shot.js";

// The string the shot ends on, set on the grid where the page prints the same characters.
const FRAGMENT = `"content":"${THESIS}"`;
const CELL = SMALL * 0.6;
const X = Math.round((W - FRAGMENT.length * CELL) / 2 / CELL) * CELL;
const Y = 16 * SMALL;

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
        rotation: frame.mul(1.6),
        echoes: 6,
        flow: 0.04,
      }),
    );
    const found = beat(t, 11);
    const alone = beat(t, 12);
    const views = [
      cells(light, {
        source,
        size: SMALL,
        offset: offsetOf(source, '"type":"fractal_noise"'),
        scroll: vec2(0, floor(frame.mul(14))),
      }),
      cells(light, {
        source,
        size: LARGE,
        offset: offsetOf(source, '"type":"path"'),
        scroll: vec2(floor(frame.mul(38)), 0),
        gain: 1.7,
      }),
      cells(light, {
        source,
        size: MEDIUM,
        offset: offsetOf(source, '"type":"color_grade"'),
        scroll: vec2(0, floor(frame.mul(24))),
        gain: 1.3,
      }),
      cells(light, {
        source,
        size: SMALL,
        offset: offsetAt(source, FRAGMENT, X, Y, SMALL),
        gain: 1.4,
        drop: tween(0, 1, alone, t.frames - alone - 4),
        seed: stepped(2),
      }),
    ];
    const mirrors = steps([0, beat(t, 8), beat(t, 9), found], [1, 2, 3, 1]);
    const back = screen(stack(black(), pick(count([beat(t, 4), beat(t, 8), found]), ...views)), {
      tile: vec2(mirrors, mirrors),
      block: [192, 54],
      mosh: pulse([beat(t, 4), beat(t, 9)], 3, 0.25),
      melt: pulse([beat(t, 9)], 8, 0.5),
      split: pulse(hitFrames(t, 4), 4, 10),
      scan: 0.1,
      seed: stepped(2),
    });

    const width = FRAGMENT.length * CELL;
    const string = n.text({
      content: FRAGMENT,
      font_family: MONO,
      font_weight: 900,
      font_size: SMALL,
      line_height: SMALL,
      color: WHITE,
      position: [X, Y],
      highlight: { paint: BLACK, padding: [10, 4] },
      font_features: { liga: 0, calt: 0 },
    });
    const marks = tracker({
      x: X - 14,
      y: Y - 8,
      width: width + 28,
      height: SMALL + 16,
      readout: "text   params.content",
    });
    const kept = show(
      move(stack(string, marks), {
        pivot: [X + width / 2, Y + SMALL / 2],
        scale: tween(1, 2.5, alone, t.frames - alone, ease.inOutCubic),
        y: tween(0, H / 2 - Y - SMALL / 2, alone, t.frames - alone, ease.inOutCubic),
      }),
      flag(frame.gte(found)),
    );
    return stack(back, kept);
  },
};
