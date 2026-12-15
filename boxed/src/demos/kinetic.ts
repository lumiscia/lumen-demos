import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import { halftone } from "../shaders/halftone.js";
import { zoom } from "../components/layers.js";
import { decay } from "../components/motion.js";
import { beat, ink, lettering, stack } from "./art.js";

export function kinetic() {
  const word = e.min(e.floor(beat), 2);
  const age = beat.sub(word);
  const size = decay(age, 9)
    .mul(e.cos(age.mul(8)))
    .mul(-0.33)
    .add(1.07)
    .sub(age.mul(0.073));
  const angle = age.mul(5.39).sub(e.cos(word.mul(Math.PI)).mul(10.89));
  const burst = halftone.node({ word, size, angle, beat });
  const copy = e.keyframes(beat, "hold", [e.key(0, "POP!"), e.key(1, "ZAP!"), e.key(2, "BOOM!")]);
  const style = { font_family: fonts.Anton, font_weight: 400, letter_spacing: -3 };
  const outline = n.erode_dilate({
    source: lettering(copy, 960, 720, 657, ink, style),
    radius: 21,
  });
  const shadow = n.shadow({
    source: outline,
    color: ink,
    offset_x: 17,
    offset_y: 32,
    opacity: 1,
    radius: 1,
  });
  const title = stack(shadow, lettering(copy, 960, 720, 657, "#fff8cd", style));
  return stack(burst, zoom(title, size, { scale_x: size.mul(0.83), rotate: angle }));
}
