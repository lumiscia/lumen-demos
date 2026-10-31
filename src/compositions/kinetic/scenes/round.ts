import type { Composition } from "@lumiscia/lumen-shared";
import { fonts } from "../../../shared/design/palette.js";
import { reveal } from "../type/reveal.js";
import { word } from "../type/word.js";

export function round(composition: Composition) {
  const words = [
    word(composition, {
      content: "Round",
      size: 470,
      tracking: -8,
      poses: [
        [246, 410, 620, 0.96, -1],
        [265, 220, 290, 1, -6],
        [286, 180, 250, 1.05, -8],
        [318, 110, 200, 1.1, -10],
        [342, 80, 160, 1.12, -11],
      ],
    }),
    word(composition, {
      content: "we",
      size: 202,
      family: fonts.sans,
      weight: 550,
      tracking: -10,
      poses: [
        [252, 240, 1090, 0.97, 1],
        [274, 210, 770, 1, 0],
        [300, 180, 740, 1.03, -1],
        [342, 140, 700, 1.06, -2],
      ],
    }),
    word(composition, {
      content: "go.",
      size: 356,
      family: fonts.sans,
      weight: 650,
      tracking: -19,
      poses: [
        [258, 2000, 790, 0.94, 6],
        [278, 1080, 650, 1, 0],
        [300, 1040, 610, 1.03, -1],
        [342, 980, 570, 1.08, -2],
      ],
    }),
  ];
  return reveal(composition, words, {
    width: 1920,
    height: "=tween(0, 1080, 246, 22, 'out_expo')",
    position: "=vec2(0, 540 - tween(0, 540, 246, 22, 'out_expo'))",
  });
}
