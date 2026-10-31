import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../../shared/design/palette.js";
import { rectangle } from "../../../shared/graph/scene.js";
import { timing } from "../timing.js";
import { eject, panel } from "../type/panel.js";
import { visible } from "../type/flight.js";

export function fields(composition: Composition) {
  return {
    paper: rectangle(composition, { width: 1920, height: 1080, fill_paint: palette.paper }),
    blue: [
      panel(composition, {
        width: "=tween(0, 220, 88, 10, 'out_back')",
        height: 54,
        position: [1350, 805],
        rotation: -6,
        fill_paint: palette.ink,
        opacity: visible(88, 142),
      }),
      eject(composition, {
        start: timing.blue,
        end: 256,
        source: [1460, 830],
        angle: -38,
        paint: palette.ink,
      }),
      eject(composition, {
        start: timing.blue + 4,
        end: 256,
        source: [1460, 830],
        angle: 24,
        paint: palette.orange,
      }),
      eject(composition, {
        start: timing.blue + 8,
        end: 256,
        source: [1460, 830],
        angle: -12,
        paint: palette.blue,
      }),
    ],
    orange: [
      panel(composition, {
        width: 70,
        height: "=tween(0, 360, 206, 12, 'out_back')",
        position: [210, 580],
        rotation: 8,
        fill_paint: palette.ink,
        opacity: visible(206, 260),
      }),
      eject(composition, {
        start: timing.orange - 8,
        end: 350,
        source: [240, 760],
        angle: -72,
        paint: palette.paper,
      }),
      eject(composition, {
        start: timing.orange - 3,
        end: 350,
        source: [240, 760],
        angle: -38,
        paint: palette.ink,
      }),
      eject(composition, {
        start: timing.orange + 2,
        end: 350,
        source: [240, 760],
        angle: 34,
        paint: palette.orange,
      }),
    ],
    return: [
      eject(composition, {
        start: timing.return - 6,
        end: timing.frames + 12,
        source: [1450, 270],
        angle: 55,
        paint: palette.ink,
      }),
      eject(composition, {
        start: timing.return,
        end: timing.frames + 12,
        source: [1450, 270],
        angle: -24,
        paint: palette.paper,
      }),
    ],
  };
}
