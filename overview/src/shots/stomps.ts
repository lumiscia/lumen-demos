import { pick, stack, black, white } from "../components/layers.js";
import { slam } from "../components/motion.js";
import { screen } from "../components/screen.js";
import { text } from "../components/text.js";
import { fitSize } from "../lib/fonts.js";
import { count, pulse, stepped } from "../lib/signals.js";
import { BLACK, H, HEAVY, LINE, MONO, SANS, W, WHITE, type Font } from "../theme.js";
import { every } from "../track.js";
import type { Shot } from "./shot.js";

/** Four words on the four hits that end the drums: what this video is, and how big it is. */
export function stomps(kilobytes: number): Shot {
  const lines: readonly (readonly [string, Font])[] = [
    ["This video is", SANS],
    ["film.json", MONO],
    [`${kilobytes.toLocaleString("en-US")} KB`, MONO],
    ["one file.", SANS],
  ];
  return {
    name: "stomps",
    // The end card starts a sixteenth early, to be half way across on the bar line.
    sixteenths: 15,
    build(t) {
      const beats = every(t, 4);
      const cards = lines.map(([content, family], i) => {
        const light = i % 2 === 0;
        const size = Math.min(500, fitSize(content, LINE, HEAVY, family));
        const card = stack(
          light ? white() : black(),
          text({
            content,
            x: W / 2,
            alignment_horizontal: "center",
            baseline: H / 2 + 0.33 * size,
            size,
            weight: HEAVY,
            family,
            color: light ? BLACK : WHITE,
          }),
        );
        return slam(card, beats[i] ?? 0, { from: 1.22, frames: 7, blur: 0.3 });
      });
      // Each word is torn once, half way through its beat.
      return screen(pick(count(beats.slice(1)), ...cards), {
        split: pulse(beats, 5, 12),
        tear: pulse(
          beats.map((at) => at + 10),
          2,
          0.25,
        ),
        band: 12,
        slide: 200,
        seed: stepped(2),
      });
    },
  };
}
