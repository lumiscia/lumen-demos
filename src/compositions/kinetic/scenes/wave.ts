import type { Composition } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { word } from "../type/word.js";

export function wave(composition: Composition) {
  return [
    word(composition, {
      content: "becomes",
      size: 134,
      family: fonts.sans,
      weight: 550,
      tracking: -5,
      poses: [
        [48, 190, 400, 0.96, 2],
        [64, 160, 150, 1, 0],
        [84, 140, 130, 1.03, -1],
        [112, 110, 100, 1.06, -1],
        [132, 100, 90, 1.06, -1],
      ],
    }),
    word(composition, {
      content: "a",
      size: 154,
      family: fonts.sans,
      weight: 500,
      poses: [
        [56, 170, 970, 0.96, 1],
        [74, 160, 590, 1, 0],
        [96, 150, 560, 1.03, -1],
        [132, 140, 530, 1.06, -1],
      ],
    }),
    word(composition, {
      content: "wave.",
      size: 470,
      tracking: -5,
      color: palette.orange,
      poses: [
        [56, 630, 920, 0.94, 3],
        [76, 510, 350, 1, 0],
        [98, 450, 320, 1.06, -1],
        [132, 390, 290, 1.1, -2],
      ],
    }),
  ];
}
