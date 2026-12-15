import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { sticker, sourceTitle } from "../components/print.js";
import { carton, disc, photograph } from "../components/packaging.js";
import {
  beat,
  decay,
  flash,
  glint,
  backdrop,
  pop,
  screenX,
  screenY,
} from "../components/motion.js";
import { fade, stack, zoom } from "../components/layers.js";
import { fonts } from "../media.js";

export function specs(start: number) {
  const t = beat.sub(start);
  const push = decay(t, 3.6).oneMinus();
  const box = carton({
    x: t.mul(-0.055).add(0.11),
    y: t.mul(0.067).add(push.mul(0.186)).sub(0.49),
    size: push.mul(-1.32).add(2.85).sub(t.mul(0.127)),
    yaw: t.mul(0.106).add(Math.PI - 0.24),
    pitch: -0.08,
    roll: t.mul(0.032).sub(0.09),
  });
  return flash(
    flash(
      stack(backdrop(beat), n.motion_blur({ source: photograph(box), shutter: 162, samples: 4 })),
      start,
    ),
    start + 4,
  );
}

export function source(start: number) {
  const s = beat.sub(start);
  const angle = s.mul(2.63).sub(5.4);
  const size = decay(s, 10).mul(1.6).add(1).add(s.mul(0.05));
  const copy = sourceTitle(e.smoothstep(0.72, 0.97, s));
  const title = n.shadow({
    source: zoom(copy, size, { rotate: angle, motion_blur: 162 }),
    offset_x: 0,
    offset_y: 42,
    color: "#031550",
    radius: 2,
    opacity: 1,
  });
  return flash(
    flash(glint(stack(backdrop(beat), title), s.mul(0.5).sub(0.66), -0.21, 0.79), start),
    start + 1,
    0.32,
  );
}

export function price(start: number) {
  const s = beat.sub(start);
  const box = carton({
    x: -0.247,
    y: -0.074,
    size: 0.618,
    yaw: e.sin(s.mul(1.63)).mul(0.12).add(0.31),
    pitch: 0.052,
    roll: e.sin(s.mul(3)).mul(-0.024).sub(0.086),
  });
  const cd = disc({
    x: -0.038,
    y: e.cos(s.mul(3)).mul(0.017).add(0.145),
    size: 0.179,
    yaw: -0.32,
    pitch: 0.11,
    roll: s.mul(0.1).sub(0.18),
  });
  const offer = sticker(
    "price",
    screenX(0.304),
    screenY(-0.044),
    e.max(0.001, pop(s.sub(0.39))),
    e.sin(s.mul(3)).mul(2.17).sub(9.16),
  );
  const products = stack(photograph(box), photograph(cd), offer);
  const hero = glint(stack(backdrop(beat), products), -0.141, -0.006, 0.65);
  const bar = n.render_2d({
    drawing: n.fill_2d({
      geometry: n.shape_2d({ position: [0, 1230], width: 1920, height: 210 }),
      paint: "#03134cdf",
    }),
  });
  const url = n.text({
    content: "github.com/lumiscia/lumen",
    font_family: fonts["Geist Mono"],
    font_size: 87,
    font_weight: 710,
    position: [960, 1324],
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    letter_spacing: -1.5,
    color: "#ffffff",
  });
  const push = e.num(1).div(s.mul(-0.023).add(1));
  const end = stack(zoom(hero, push), fade(stack(bar, url), e.smoothstep(0.65, 1.1, s)));
  return flash(flash(end, start), start + 0.47, 0.27);
}
