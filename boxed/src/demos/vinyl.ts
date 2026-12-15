import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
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

const bolt = path("M 30 -128 L -93 15 L -13 15 L -36 128 L 96 -27 L 14 -27 Z");
const sheen = path("M 0 0 L -328 -366 A 491 491 0 0 1 -60 -486 Z");
const disc = group(
  fill(oval(0, 0, 1020), cream),
  fill(oval(0, 0, 999), ink),
  fill(sheen, "#504693"),
  placed(fill(sheen, "#4135a1"), 0, 0, 180),
  ...Array.from({ length: 13 }, (_, i) =>
    stroke(oval(0, 0, 977 - i * 24), i % 4 ? "#6254ba" : "#0a092c", 4),
  ),
  fill(oval(0, 0, 631), pink),
  stroke(oval(0, 0, 581), cream, 7),
  fill(oval(0, 0, 335), gold),
  stroke(oval(0, 0, 330), ink, 12),
  stroke(bolt, ink, 20),
  fill(bolt, cream),
  fill(oval(0, 0, 45), ink),
  fill(oval(0, 0, 22), aqua),
);

export function vinyl() {
  const turn = shotFrame.mul(5.4);
  const phrase = "WAVE FM  •  LUMEN  •  WAVE FM  •  LUMEN  •  ";
  const fontSize = 51;
  // Undo Geist Mono's 0.6 em advance before placing each glyph on the circle.
  const advance = e.glyph.sub((phrase.length - 1) / 2).mul(fontSize * 0.6);
  const a = e.glyph.mul((2 * Math.PI) / phrase.length).add(turn.mul(Math.PI / 180));
  const copy = lettering(phrase, 920, 650, fontSize, cream, {
    font_weight: 850,
    font_family: fonts["Geist Mono"],
    glyph_offset: e.vec2(e.sin(a).mul(233).sub(advance), e.cos(a).mul(-233)),
    glyph_rotation: a.mul(180 / Math.PI),
  });
  const arm = path("M0 0 L-45 457 L-294 639");
  const needle = group(
    stroke(arm, ink, 76),
    stroke(arm, cream, 48),
    stroke(arm, aqua, 15),
    placed(fill(box(-64, -99, 128, 198, 22), ink), -310, 656, 52),
    placed(fill(box(-53, -89, 106, 178, 15), pink), -310, 656, 52),
    fill(oval(0, 0, 208), ink),
    fill(oval(0, 0, 168), aqua),
    fill(oval(0, 0, 102), blue),
    fill(oval(0, 0, 35), cream),
  );
  return stack(
    bg("#fb5b29"),
    draw(
      rays(gold, 22),
      sparkles(cream),
      fill(oval(944, 680, 1020), ink),
      placed(disc, 920, 650, turn),
    ),
    copy,
    draw(
      placed(
        needle,
        1588,
        256,
        e.out_cubic(shotFrame.div(15).clamp(0, 1)).mul(31).sub(34).add(beat),
      ),
    ),
  );
}

export function repeaters() {
  const i = e.instance;
  const t = shotFrame.div(39);
  const fan = e.out_cubic(t.mul(1.54).clamp(0, 1));
  const a = i
    .mul(0.37)
    .add(shotFrame.mul(0.14))
    .add(e.sin(beat.mul(2)).mul(i).mul(0.033));
  const radius = i.mul(13.2).add(202).mul(fan);
  const size = i.mul(0.015).add(0.6).add(kick.mul(0.18));
  const discs = n.instance_2d({
    count: 59,
    drawing: group(
      fill(oval(0, 0, 257), ink),
      stroke(oval(0, 0, 242), cream, 7),
      stroke(oval(0, 0, 202), blue, 6),
      stroke(oval(0, 0, 168), blue, 6),
      fill(oval(0, 0, 130), gold),
      placed(fill(bolt, pink), 0, 0, 0, 0.44),
      fill(oval(0, 0, 11), cream),
    ),
    scale: e.vec2(size, size),
    rotation: a.mul(57.3),
    position: e.vec2(e.cos(a).mul(radius).add(960), e.sin(a).mul(radius).add(674)),
  });
  const zoom = e.out_back(t.mul(1.56).clamp(0, 1)).mul(-0.65).add(1).add(kick.mul(0.049));
  return stack(
    bg("#bf45f4"),
    draw(rays(pink), discs, placed(disc, 960, 674, shotFrame.mul(10), zoom)),
  );
}
