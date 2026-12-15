import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import {
  aqua,
  bg,
  box,
  blue,
  cream,
  draw,
  fill,
  shotFrame,
  gold,
  group,
  ink,
  kick,
  lettering,
  oval,
  path,
  pink,
  placed,
  rays,
  sparkles,
  stack,
  stroke,
} from "./art.js";

export function station() {
  const lag = e.glyph.mul(2.1);
  const lift = e.out_back(shotFrame.add(3).sub(lag).div(10).clamp(0, 1)).oneMinus().mul(-1090);
  const phase = shotFrame.mul(0.26).sub(e.glyph.mul(1.36));
  const name = ([ink, blue, aqua, pink, gold, cream] as const).map((color, index) => {
    const height = e
      .sin(phase.sub((5 - index) * 0.15))
      .mul(88)
      .add(lift);
    return lettering("WAVE", 960, 747 - index * 27, 608, color, {
      font_family: fonts.Anton,
      font_weight: 400,
      rotation: -8,
      letter_spacing: 6,
      glyph_offset: e.vec2(0, height),
      glyph_rotation: e.cos(phase).mul(8),
      stroke: { width: 17, paint: ink },
    });
  });
  const pop = e.max(0.001, e.spring(e.max(0, shotFrame.sub(13)).div(24), 280, 13));
  const chip = oval(0, 0, 390, 242);
  const wave = path("M-100 1080 Q 180 900 440 1080 T 980 1080 T 1520 1080 T 2600 1080");
  const waves = Array.from({ length: 6 }, (_, i) =>
    placed(stroke(wave, i % 2 ? cream : aqua, 27), shotFrame.mul(-6), i * 66),
  );
  return stack(
    bg("#0086ef"),
    draw(rays("#00bdec"), fill(oval(960, 616, 983), gold), ...waves, sparkles(cream)),
    ...name,
    draw(
      placed(fill(chip, ink), 1470, 926, 12, pop),
      placed(group(fill(chip, pink), stroke(chip, ink, 14)), 1470, 905, 12, pop),
    ),
    lettering("FM", 1470, 905, 165, cream, {
      rotation: 12,
      letter_spacing: -9,
      scale: e.vec2(pop, pop),
    }),
  );
}

export function tuner() {
  // The same frequency drives the display, needle and station lock.
  const mhz = e.keyframes(
    shotFrame,
    e.key(0, 88.1, "out_cubic"),
    e.key(11, 94.3, "in_out_cubic"),
    e.key(21, 102.7, "out_back"),
    e.key(30, 99.9, "hold"),
  );
  const lock = e.abs(mhz.sub(99.9)).lt(0.05).and(shotFrame.gte(28));
  const x = mhz.sub(88).mul(75).add(210);
  const led = e.when(lock, e.hex("#b9ff28"), e.hex(gold));
  const ticks = n.instance_2d({
    count: 101,
    drawing: fill(box(-3, 0, 6, 86), cream),
    position: e.vec2(e.instance.mul(15).add(210), 811),
    scale: e.vec2(1, e.when(e.mod(e.instance, 10).eq(0), 1, 0.49)),
  });
  const levels = n.instance_2d({
    count: 28,
    position: e.vec2(e.instance.mul(51).add(270), 666),
    drawing: fill(box(-16, -72, 32, 144, 8), aqua),
    scale: e.vec2(
      1,
      e
        .sin(e.instance.mul(1.35).add(shotFrame.mul(0.55)))
        .mul(0.45)
        .add(0.57)
        .add(kick.mul(0.2)),
    ),
  });
  const labels = Array.from({ length: 6 }, (_, i) =>
    lettering(String(88 + i * 4), 210 + 300 * i, 980, 72, cream, {
      font_family: fonts["Geist Mono"],
    }),
  );
  return stack(
    bg(ink),
    draw(
      fill(box(55, 92, 1810, 1098, 90), blue),
      stroke(box(84, 120, 1752, 1040, 76), aqua, 12),
      fill(box(107, 150, 1706, 984, 68), "#0d1036"),
      ticks,
      levels,
      fill(box(198, 795, 1524, 9), aqua),
      placed(fill(box(-7, 0, 14, 307), pink), x, 759),
      placed(fill(path("M-30 0 L30 0 L0 44 Z"), pink), x, 750),
      fill(box(1305, 220, 429, 151, 30), pink),
    ),
    ...labels,
    lettering(e.format(mhz, 1), 762, 392, e.when(mhz.gte(99.96), 330, 396), led, {
      font_family: fonts["Geist Mono"],
      letter_spacing: -29,
    }),
    lettering("FM", 1510, 475, 144, aqua),
    lettering(e.when(lock, "ON AIR", "SEEK"), 1520, 295, 83, cream),
  );
}
