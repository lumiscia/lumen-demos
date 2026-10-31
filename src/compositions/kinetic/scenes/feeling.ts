import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { reveal } from "../type/reveal.js";
import { word } from "../type/word.js";

export function feeling(composition: Composition) {
  const words = [
    word(composition, {
      content: "Follow",
      size: 426,
      tracking: -6,
      color: palette.paper,
      poses: [
        [132, 160, 290, 0.97, 2],
        [150, 140, 80, 1, 0],
        [182, 110, 60, 1.03, -1],
        [210, 80, 40, 1.06, -2],
        [246, 50, 10, 1.08, -3],
      ],
    }),
    word(composition, {
      content: "the",
      size: 138,
      family: fonts.sans,
      weight: 500,
      tracking: -5,
      color: palette.paper,
      poses: [
        [143, 170, 1020, 0.97, 1],
        [164, 150, 620, 1, 0],
        [192, 140, 600, 1.03, 0],
        [246, 120, 570, 1.06, -1],
      ],
    }),
    word(composition, {
      content: "feeling.",
      size: 424,
      tracking: -5,
      color: palette.paper,
      poses: [
        [146, 1950, 560, 0.96, 4],
        [166, 570, 430, 1, 0],
        [194, 520, 410, 1.03, -1],
        [246, 460, 380, 1.06, -2],
      ],
    }),
  ];
  return reveal(composition, words, {
    width: "=tween(0, 1920, 132, 22, 'out_expo')",
    height: 1080,
    position: "=vec2(960 - tween(0, 960, 132, 22, 'out_expo'), 0)",
  });
}
