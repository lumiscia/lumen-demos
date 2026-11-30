import { ease, sec, tween } from "@lumiscia/lumen-shared";
import type { HexColor, Num } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { ICON_X, NODE, nodes, passOrder, passRow } from "../lib/layout.js";
import type { NodeName } from "../lib/layout.js";
import type { Pose } from "../lib/pose.js";
import { beats, opens } from "../timing.js";
import { shape, text } from "./ink.js";

/** A graph card's place over time: node in the graph, pass in the plan, slice of the command buffer. */
export interface CardTrack {
  readonly x: Num;
  readonly y: Num;
  readonly width: Num;
  readonly height: Num;
  readonly unfold: Num;
  readonly open: number;
}

export const COMMAND = { x: 360, y: 516, width: 1200, height: 24 } as const;

export function cardTrack(name: NodeName): CardTrack {
  const index = passOrder.indexOf(name);
  const node = nodes[name];
  const [rowX, rowY] = passRow(index);
  const compile = (by: number) =>
    tween(0, by, sec(beats.compile + index * 0.14), sec(1.1), ease.inOutCubic);
  const submit = (by: number) =>
    tween(0, by, sec(beats.submit + 0.3 + index * 0.08), sec(0.7), ease.inOutCubic);
  const extend = beats.extend + index * 0.1;
  return {
    x: plus(node.x, compile(rowX - node.x), submit(COMMAND.x - rowX)),
    y: plus(node.y, compile(rowY - node.y), submit(COMMAND.y - rowY)),
    width: plus(
      NODE.width,
      tween(0, 1100 - NODE.width, sec(extend), sec(0.6), ease.outBack),
      submit(COMMAND.width - 1100),
    ),
    height: plus(NODE.height, submit(COMMAND.height - NODE.height)),
    unfold: tween(0, 1, sec(opens[name]), sec(0.45), ease.outBack),
    open: opens[name],
  };
}

/** Where a card shows a 0.1-scale view of the part of the frame it produces. */
export function iconPose(track: CardTrack): Pose {
  return { x: plus(track.x, ICON_X), y: plus(track.y, 21), scale: 0.1 };
}

export function card(track: CardTrack, title: string, accent: HexColor) {
  const visible = between(sec(track.open), sec(beats.bar + 0.1));
  const width = times(track.width, track.unfold);
  const leaving = tween(1, 0, sec(beats.submit), sec(0.3), ease.inCubic);
  const ports = tween(0, 1, sec(track.open + 0.3), sec(0.2), ease.outCubic).mul(
    tween(1, 0, sec(beats.compile), sec(0.4), ease.inCubic),
  );
  return [
    shape({
      position: point(plus(track.x, 8), plus(track.y, 8)),
      width,
      height: track.height,
      fill_paint: palette.ink,
      opacity: visible,
      motion_blur: 180,
    }),
    shape({
      position: point(track.x, track.y),
      width,
      height: track.height,
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 2,
      opacity: visible,
      motion_blur: 180,
    }),
    shape({
      position: point(track.x, track.y),
      width: 10,
      height: track.height,
      fill_paint: accent,
      opacity: visible,
    }),
    text({
      content: title,
      font_family: fonts.mono,
      font_size: 22,
      position: point(plus(track.x, 30), plus(track.y, 34)),
      opacity: tween(0, 1, sec(track.open + 0.2), sec(0.2), ease.outCubic).mul(leaving),
    }),
    ...[0, 1].map((side) =>
      shape({
        geometry_kind: "ellipse",
        position: point(
          plus(track.x, times(side, width), -8),
          plus(track.y, times(track.height, 0.5), -8),
        ),
        width: 16,
        height: 16,
        fill_paint: palette.paper,
        stroke_enabled: true,
        stroke_paint: palette.ink,
        stroke_width: 3,
        opacity: ports,
      }),
    ),
  ];
}
