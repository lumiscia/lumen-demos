import { frame, nodes as n } from "@lumiscia/lumen-shared";

import { black, pick, show, stack, white } from "../components/layers.js";
import { slam } from "../components/motion.js";
import { B2, lead, reel } from "../components/poster.js";
import { screen } from "../components/screen.js";
import { outline, rect } from "../components/shapes.js";
import { label, text } from "../components/text.js";
import { fit } from "../lib/measure.js";
import { flag, pulse, stepped, steps, words } from "../lib/signals.js";
import { BLACK, DIM, FULL, HEAVY, M, RIGHT, WHITE } from "../theme.js";
import { beat, every, hitFrames, type Clock } from "../timing.js";
import type { Shot } from "./shot.js";

const PROJECTS = [
  "launch_video.proj",
  "launch_video_v2.proj",
  "launch_video_FINAL.proj",
  "launch_video_FINAL_fixed_2.proj",
] as const;

const REMAINING = [
  "2 hours 11 minutes",
  "38 minutes",
  "6 hours 2 minutes",
  "1 hour 40 minutes",
  "12 minutes",
  "2 hours 11 minutes",
].map((left) => `${left} remaining`);

/** The line's ending spins through project files and lands as "a project file." */
function project(t: Clock, named: number) {
  const spins = every(t, 1, 0, 4);
  const phrase = slam(
    text({
      content: "a project file.",
      x: M,
      baseline: B2,
      size: fit("a project file.", FULL),
      weight: HEAVY,
      color: BLACK,
    }),
    named,
    { from: 1.14, pivot: [M, B2] },
  );
  const spinning = stack(
    reel({ names: PROJECTS, frames: spins, color: BLACK }),
    outline({
      x: M - 30,
      y: B2 - 250,
      width: FULL + 60,
      height: 320,
      stroke: BLACK,
      strokeWidth: 5,
    }),
  );
  const sizes = words(spins, ["4.1 GB", "4.1 GB", "4.6 GB", "4.7 GB"]);
  return slam(
    stack(
      white(),
      lead(BLACK),
      show(spinning, flag(frame.lt(named))),
      show(phrase, flag(frame.gte(named))),
      label({ content: "~/Projects/launch", x: M, baseline: 150, color: BLACK, size: 34 }),
      label({ content: sizes, x: M, baseline: 150, color: BLACK, size: 34, ...RIGHT }),
    ),
    0,
    { from: 1.1, blur: 0.2 },
  );
}

/** The line itself as an export bar, which goes backwards as often as forwards. */
function exporting(t: Clock, half: number) {
  const size = fit("an export bar.", FULL);
  const box = { x: M - 30, y: B2 - 0.8 * size, width: FULL + 60, height: 1.08 * size } as const;
  const stalls = [half, beat(t, 9), beat(t, 10), beat(t, 12), beat(t, 14), beat(t, 15)];
  const done = steps(stalls, [0.41, 0.49, 0.4, 0.47, 0.55, 0.46]);
  // The words turn black where the bar has filled.
  const bar = n.merge({
    blend_mode: "difference",
    base: stack(black(), rect({ ...box, width: done.mul(box.width), fill: WHITE })),
    overlay: text({ content: "an export bar.", x: M, baseline: B2, size, weight: HEAVY }),
  });
  const percent = words(stalls, ["41%", "49%", "40%", "47%", "55%", "46%"]);
  return slam(
    stack(
      bar,
      outline({ ...box, stroke: WHITE, strokeWidth: 5 }),
      lead(WHITE),
      label({ content: words(stalls, REMAINING), x: M, baseline: 1000, color: DIM, size: 40 }),
      label({ content: percent, x: M, baseline: 1000, color: WHITE, size: 56, ...RIGHT }),
    ),
    half,
    { from: 1.1, blur: 0.2 },
  );
}

/** The drums come in. A project file, then an export bar. */
export const drop: Shot = {
  name: "drop",
  sixteenths: 16,
  build(t) {
    const named = beat(t, 4);
    const half = beat(t, 8);
    const jolts = hitFrames(t, 6).filter((at) => at !== 0 && at !== named && at !== half);
    return screen(pick(flag(frame.gte(half)), project(t, named), exporting(t, half)), {
      tear: pulse(jolts, 3, 0.3),
      band: 16,
      slide: 240,
      split: pulse(jolts, 4, 9),
      seed: stepped(2),
    });
  },
};
