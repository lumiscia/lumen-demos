import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { conditions, speedup, times } from "../benchmark.js";
import { box, draw, fill, group, path, placed, stroke } from "../components/draw.js";
import { stack } from "../components/layers.js";
import { beat, flash, glint, pop } from "../components/motion.js";
import { fonts } from "../media.js";
import { comparisonBeats, reelEnd } from "../timing.js";

const t = beat.sub(reelEnd).clamp(0, comparisonBeats);
const ink = "#08093b";

function speedway() {
  const sky = n.background({
    paint: {
      type: "linear",
      start: [0, 0],
      end: [0, 1],
      stops: [
        [0, "#121174"],
        [0.34, "#027dff"],
        [0.62, "#7324df"],
        [0.83, "#2f0a86"],
        [1, ink],
      ],
    },
  });
  const i = e.instance;
  const stripes = n.instance_2d({
    drawing: fill(path("M0 0 L660 -8 L660 12 Z"), "#65faff"),
    count: 82,
    position: e.vec2(
      e
        .fract(e.random(1, i).add(t.mul(e.random(2, i).add(0.41))))
        .mul(3000)
        .sub(1600),
      e.random(3, i).mul(1270).sub(635),
    ),
    scale: e.vec2(e.random(4, i).add(0.25), e.random(5, i).add(0.15)),
    opacity: e.random(6, i).mul(0.57),
  });
  const checks = n.instance_2d({
    drawing: fill(box(0, 0, 56, 56), "#f2ffff"),
    count: 40,
    position: e.vec2(i.mul(56).sub(224).add(e.fract(t).mul(112)), e.mod(i, 2).mul(56)),
  });
  const flag = group(
    fill(box(-160, 0, 2240, 112), ink),
    checks,
    fill(box(-160, 112, 2240, 10), "#ff327d"),
  );
  const brand = group(
    fill(path("M-299 -100 H299 L230 65 H-230 Z"), ink),
    fill(lettering("LUMEN", 84, 9), "#ffffff"),
  );
  return stack(
    sky,
    draw(
      placed(stripes, 960, 550, -6),
      placed(flag, 0, -12),
      placed(flag, 1920, 1452, 180),
      placed(brand, 960, 81),
    ),
  );
}

function lettering(content: string, size: number, letter_spacing = 0) {
  return n.text_2d({
    content,
    font_family: fonts.Anton,
    font_size: size,
    letter_spacing,
    font_weight: 400,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
  });
}

function headline() {
  const number = lettering(speedup, 472, 18);
  const chrome = group(
    placed(stroke(number, ink, 47), 0, 29),
    stroke(number, "#061856", 39),
    stroke(number, "#e0ffff", 16),
    fill(number, {
      type: "linear",
      start: [0, 0],
      end: [0, 1],
      stops: [
        [0, "#79dfff"],
        [0.41, "#ffffff"],
        [0.49, "#b8f7ff"],
        [0.5, "#2244bb"],
        [0.83, "#80d7ff"],
        [1, "#ffffff"],
      ],
    }),
  );
  const words = lettering("RENDER SPEED", 172);
  const gold = group(
    placed(stroke(words, ink, 28), 0, 18),
    stroke(words, ink, 23),
    fill(words, {
      type: "linear",
      start: [0, 0],
      end: [0, 1],
      stops: [
        [0, "#fffec9"],
        [0.53, "#ffed28"],
        [1, "#ff8705"],
      ],
    }),
  );
  const arrow = path("M-66 -72 L-9 -72 L47 0 L-9 72 L-66 72 L-10 0 Z");
  const chevrons = group(
    ...(["#ff246d", "#ff9b00", "#ffef22"] as const).map((color, i) =>
      placed(group(stroke(arrow, ink, 15), fill(arrow, color)), i * 88, 0),
    ),
  );
  const punch = e
    .sin(t.mul(Math.PI * 2))
    .mul(0.011)
    .add(1);
  const title = group(
    placed(chrome, 0, -119),
    placed(
      group(gold, placed(chevrons, -780, 0), placed(chevrons, 780, 0, 0, -1, 1)),
      0,
      224,
      0,
      pop(t.sub(0.44)).clamp(0.001, 1.12),
    ),
  );
  const enter = e.out_cubic(t.div(0.67).clamp(0, 1)).oneMinus();
  return placed(
    title,
    enter.mul(-1900).add(960),
    545,
    t.mul(0.35).sub(5),
    punch.mul(t.mul(0.009).add(0.944)),
  );
}

export function comparison() {
  const results = times.map(({ name, time, x, nameX, timeX }, i) => {
    const appear = pop(t.sub(0.96 + i * 0.38)).clamp(0.001, 1.1);
    return placed(
      group(
        placed(fill(lettering(name, 120), "#ffffff"), nameX, 0),
        placed(fill(lettering(time, 152), "#ffed28"), timeX, 0),
      ),
      x,
      1060,
      0,
      appear,
    );
  });
  const caption = n.text_2d({
    content: conditions,
    font_family: fonts["Geist Mono"],
    font_size: 62,
    font_weight: 780,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: [960, 1236],
  });
  const stage = stack(
    speedway(),
    draw(
      headline(),
      fill(box(0, 928, 1920, 400), "#08093bef"),
      fill(box(0, 928, 1920, 10), "#ff3682"),
      ...results,
      placed(
        fill(lettering("VS", 86), "#ff568a"),
        858,
        1060,
        0,
        pop(t.sub(1.12)).clamp(0.001, 1.1),
      ),
      fill(caption, "#8cfbff"),
    ),
  );
  const shine = glint(stage, t.mul(0.22).sub(0.81), -0.34, 0.67);
  return flash(flash(shine, reelEnd), reelEnd + comparisonBeats);
}
