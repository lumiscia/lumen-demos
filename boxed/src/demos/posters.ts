import { expressions as e, nodes as n, type HexColor } from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import {
  aqua,
  beat,
  bg,
  blue,
  box,
  cream,
  draw,
  fill,
  shotFrame,
  gold,
  grape,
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
  type Raster,
} from "./art.js";

export function cutout(sky: Raster) {
  const zoom = e.in_expo(shotFrame.sub(24).div(15).clamp(0, 1));
  const size = zoom.mul(11).add(1).add(beat.mul(0.031));
  const title = (color: HexColor, offset: number) =>
    lettering("FLY", 960, 668 + offset, 1020, color, {
      font_family: fonts.Anton,
      font_weight: 400,
      letter_spacing: 22,
      rotation: e.sin(beat.mul(1.4)).mul(6),
      scale: e.vec2(size, size),
    });
  const stencil = title(cream, 0);
  const base = stack(
    bg("#321480"),
    draw(rays("#5613b4", 24), sparkles(aqua)),
    title(ink, 77),
    title(pink, 44),
    title(cream, 17),
  );
  const typed = n.merge({
    base,
    overlay: sky,
    mask: stencil,
    mask_mode: "alpha",
  });
  return stack(
    typed,
    n.opacity({
      source: sky,
      opacity: e.in_out_cubic(shotFrame.sub(32).div(7).clamp(0, 1)),
    }),
  );
}

export function lyrics() {
  const words = ["MAKE", "SOME", "NOISE!"];
  const layers = words.map((word, i) => {
    const age = shotFrame.sub(i * 10);
    const active = i === 2 ? age.gte(0) : age.gte(0).and(age.lt(10));
    const jump = e.max(0.01, e.spring(e.max(0, age).div(24), 290, 16));
    const big = e.when(active, jump.mul(0.19).add(0.96), 0.96);
    const color = ([gold, aqua, pink] as const)[i]!;
    return lettering(
      [
        {
          text: word,
          highlight: {
            paint: e.when(active, e.hex(color), e.hex(ink)),
            radius: 38,
            padding: [44, 3],
          },
          color: e.when(active, e.hex(ink), e.hex(cream)),
        },
      ],
      960 + (i === 1 ? 92 : -81),
      305 + i * 353,
      281,
      cream,
      {
        font_family: fonts.Inter,
        letter_spacing: -16,
        rotation: i === 1 ? 3 : -3,
        scale: e.vec2(big, big),
        glyph_offset: e.vec2(0, e.sin(e.glyph.mul(1.3).add(beat.mul(4))).mul(12)),
      },
    );
  });
  const stripes = n.instance_2d({
    drawing: fill(box(-1400, 0, 2800, 65), grape),
    count: 20,
    rotation: -19,
    position: e.vec2(960, e.instance.mul(142).sub(690).add(shotFrame.mul(4))),
  });
  return stack(bg(blue), draw(stripes, sparkles(cream, 68)), ...layers);
}

export function garden() {
  const colors = [
    gold,
    "#ff793d",
    pink,
    "#ff80c1",
    grape,
    blue,
    aqua,
    "#5ff590",
    "#a7e741",
    "#ffe86c",
  ] as const;
  const petal = oval(0, -315, 239, 406);
  const petals = colors.map((c, i) =>
    placed(group(stroke(petal, ink, 28), fill(petal, c)), 0, 0, shotFrame.mul(4.8).add(36 * i)),
  );
  const wink = e.abs(shotFrame.sub(19)).mul(0.45).clamp(0.09, 1);
  const face = group(
    fill(oval(0, 0, 547), ink),
    fill(oval(0, 0, 514), gold),
    placed(fill(oval(0, 0, 62, 131), ink), -88, -55),
    placed(fill(oval(0, 0, 62, 131), ink), 88, -55, 0, 1, wink),
    stroke(path("M -152 39 C -103 208 103 208 152 39"), ink, 25),
    ...[-1, 1].map((s) => fill(oval(s * 172, 23, 68, 35), pink)),
  );
  const daisy = group(...petals, placed(face, 0, 0, e.sin(beat.mul(2.5)).mul(14)));
  const angle = e.instance.mul((2 * Math.PI) / 7).add(beat.mul(1.13));
  const orbit = n.instance_2d({
    count: 7,
    drawing: daisy,
    scale: [0.354, 0.354],
    position: e.vec2(e.cos(angle).mul(862).add(960), e.sin(angle).mul(733).add(646)),
  });
  const tiles = n.instance_2d({
    count: 140,
    drawing: fill(box(0, 0, 202, 202), "#df84fc"),
    position: e.vec2(
      e
        .mod(e.instance, 10)
        .mul(404)
        .sub(2090)
        .add(e.mod(e.floor(e.instance.div(10)), 2).mul(202)),
      e.floor(e.instance.div(10)).mul(202).sub(1414),
    ),
  });
  return stack(
    bg("#a24bfa"),
    draw(
      placed(tiles, 960, 720, shotFrame.mul(0.82), 1),
      orbit,
      placed(daisy, 960, 638, 0, kick.mul(0.126).add(0.965)),
    ),
  );
}
