import type { Composition } from "@lumiscia/lumen-shared";
import { fonts } from "../../../shared/design/palette.js";
import { word } from "../type/word.js";

export function opening(composition: Composition, offset = 0) {
  return [
    word(composition, {
      content: "A",
      size: 136,
      family: fonts.sans,
      weight: 550,
      offset,
      poses: [
        [-12, 170, 430, 0.95, 2],
        [0, 160, 200, 1, 0],
        [24, 140, 175, 1.03, 0],
        [40, 130, 150, 1.05, -1],
        [62, 110, -800, 1.1, -3],
        [80, 100, -1600, 1.1, -3],
      ],
    }),
    word(composition, {
      content: "word",
      size: 480,
      tracking: -6,
      offset,
      poses: [
        [-12, 440, 360, 0.94, 2],
        [0, 350, 100, 1, 0],
        [24, 310, 65, 1.03, -1],
        [40, 280, 40, 1.06, -1],
        [62, 240, -850, 1.12, -4],
        [80, 220, -1700, 1.12, -4],
      ],
    }),
  ];
}
