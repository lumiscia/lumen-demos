import {
  ease,
  frame,
  hex,
  key,
  keyframes,
  mod,
  nodes as n,
  tween,
  vec2,
  when,
  type Condition,
  type Expr,
  type Key,
} from "@lumiscia/lumen-shared";

import { CLIMB, cells, printed } from "../components/cells.js";
import { PX, PY } from "../components/finished.js";
import { graph } from "../components/graph.js";
import { headline } from "../components/headline.js";
import { black, stack } from "../components/layers.js";
import { picture } from "../components/picture.js";
import { breakup, bursts, screen } from "../components/screen.js";
import { stroke } from "../components/shapes.js";
import { form } from "../lib/forms.js";
import { top } from "../lib/measure.js";
import { count, pulse, stepped } from "../lib/signals.js";
import { offsetAt } from "../lib/source.js";
import { BLACK, BLUE, HEAVY, LARGE, M, MONO, PINK, SMALL, WHITE, type Hex } from "../theme.js";
import { beat, hitFrames } from "../timing.js";
import type { Shot } from "./shot.js";

const SMALLER = 0.6;
const LARGER = 1.2;

/** One side of the diff. The line that is in force is set solid, and the other falls back. */
function change(content: string, baseline: number, color: Hex, on: Condition) {
  return n.text({
    content,
    font_family: MONO,
    font_weight: HEAVY,
    font_size: 78,
    color: when(on, hex(BLACK), hex(color)),
    position: vec2(tween(M - 60, M + 20, 4, 10, ease.outExpo), top(baseline, 78)),
    highlight: { paint: when(on, hex(color), hex("#00000000")), padding: [20, 12] },
    opacity: tween(0, 1, 4, 6),
    font_features: { liga: 0, calt: 0 },
  });
}

/** One value changes back and forth, and the form is that value. */
export const diff: Shot = {
  name: "diff",
  sixteenths: 16,
  build(t, source) {
    const flips = hitFrames(t, 6, 2);
    const keys: Expr<Key<number>>[] = flips.flatMap((at, i) => [
      key(at, i % 2 === 0 ? SMALLER : LARGER, "out_back"),
      key(at + 4, i % 2 === 0 ? LARGER : SMALLER, "hold"),
    ]);
    const size = keyframes(frame, key(-1, SMALLER, "hold"), ...keys);
    const big = mod(count(flips), 2).gte(1);

    const pose = {
      cx: PX + 40,
      cy: PY - 60,
      form: form(2),
      scale: size,
      rotation: frame.mul(0.5),
    } as const;
    const subject = picture({ ...pose, echoes: 3 });
    const print = cells(subject, {
      source,
      size: SMALL,
      offset: offsetAt(source, '"type":"path"', PX - 240, PY - 200, SMALL),
      scroll: CLIMB,
      gain: 1.6,
    });
    // The outline is drawn over its own text, so that the change of size reads at a glance.
    const rim = stroke({
      data: pose.form,
      paint: WHITE,
      width: 5,
      position: [pose.cx, pose.cy],
      scale: vec2(size, size),
      rotation: pose.rotation,
    });
    const back = screen(stack(black(), print, rim), {
      split: pulse(flips, 3, 10),
      scan: 0.1,
      seed: stepped(2),
    });

    const whole = stack(
      back,
      ...headline("Diff", "Write"),
      change(`- "scale": ${SMALLER.toFixed(2)}`, 530, PINK, big.not()),
      change(`+ "scale": ${LARGER.toFixed(2)}`, 670, BLUE, big),
      graph({ lit: (node) => (node === 3 ? big : frame.lt(0)) }),
    );
    return bursts(
      screen(whole, breakup(t.frames, 4)),
      [printed(whole, source, LARGE)],
      [beat(t, 12)],
    );
  },
};
