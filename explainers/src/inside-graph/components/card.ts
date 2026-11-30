import { ease, sec, tween, vec2 } from "@lumiscia/lumen-sdk";
import type { HexColor, Num } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { ellipse, rect, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { palette } from "../../theme.js";
import { iconX, nodeSize, nodes, passOrder, passRow } from "../lib/layout.js";
import type { NodeName } from "../lib/layout.js";
import type { Pose } from "../lib/pose.js";
import { beats, opens } from "../timing.js";
import { label } from "./label.js";

/** A graph card's place over time: node in the graph, pass in the plan, slice of the command buffer. */
export interface CardTrack {
  readonly x: Num;
  readonly y: Num;
  readonly width: Num;
  readonly height: Num;
  /** How far the card has unfolded around its icon, from 0 to 1. */
  readonly unfold: Num;
  /** Second the card starts to unfold. */
  readonly open: number;
}

/** The command buffer every card becomes a slice of. */
export const command = { x: 360, y: 516, width: 1200, height: 24 } as const;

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
    x: plus(node.x, compile(rowX - node.x), submit(command.x - rowX)),
    y: plus(node.y, compile(rowY - node.y), submit(command.y - rowY)),
    width: plus(
      nodeSize.width,
      tween(0, 1100 - nodeSize.width, sec(extend), sec(0.6), ease.outBack),
      submit(command.width - 1100),
    ),
    height: plus(nodeSize.height, submit(command.height - nodeSize.height)),
    unfold: tween(0, 1, sec(opens[name]), sec(0.45), ease.outBack),
    open: opens[name],
  };
}

/** Where a card shows a 0.1-scale view of the part of the frame it produces. */
export function iconPose(track: CardTrack): Pose {
  return { x: plus(track.x, iconX), y: plus(track.y, 21), scale: 0.1 };
}

export function card(track: CardTrack, title: string, accent: HexColor): Drawing[] {
  const visible = between(sec(track.open), sec(beats.bar + 0.1));
  const width = times(track.width, track.unfold);
  const leaving = tween(1, 0, sec(beats.submit), sec(0.3), ease.inCubic);
  const ports = tween(0, 1, sec(track.open + 0.3), sec(0.2), ease.outCubic).mul(
    tween(1, 0, sec(beats.compile), sec(0.4), ease.inCubic),
  );
  const body = { position: vec2(track.x, track.y), width, height: track.height };
  return [
    rect(
      { ...body, position: vec2(plus(track.x, 8), plus(track.y, 8)) },
      { fill: palette.ink, opacity: visible },
    ),
    rect(body, { fill: palette.paper, stroke: palette.ink, width: 2, opacity: visible }),
    rect({ ...body, width: 10 }, { fill: accent, opacity: visible }),
    label(title, plus(track.x, 30), plus(track.y, 34), {
      opacity: tween(0, 1, sec(track.open + 0.2), sec(0.2), ease.outCubic).mul(leaving),
    }),
    ...[0, 1].map((side) =>
      ellipse(
        {
          position: vec2(
            plus(track.x, times(side, width), -8),
            plus(track.y, times(track.height, 0.5), -8),
          ),
          width: 16,
          height: 16,
        },
        { fill: palette.paper, stroke: palette.ink, width: 3, opacity: ports },
      ),
    ),
  ];
}
