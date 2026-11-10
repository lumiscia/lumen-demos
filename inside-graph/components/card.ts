import type { HexColor } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { appear, disappear, gate, move, product, sum, vector } from "../clock.js";
import type { Scalar } from "../clock.js";
import type { Drawing, Pose } from "../graph/drawing.js";
import { ICON_X, NODE, nodes, passOrder, passRow } from "../layout.js";
import type { NodeName } from "../layout.js";
import { opens, times } from "../timeline.js";

/** A graph card's place over time: node in the graph, pass in the plan, slice of the command buffer. */
export interface CardTrack {
  readonly x: Scalar;
  readonly y: Scalar;
  readonly width: Scalar;
  readonly height: Scalar;
  readonly unfold: Scalar;
  readonly open: number;
}

export const COMMAND = { x: 360, y: 516, width: 1200, height: 24 } as const;

export function cardTrack(name: NodeName): CardTrack {
  const index = passOrder.indexOf(name);
  const node = nodes[name];
  const [rowX, rowY] = passRow(index);
  const compile = times.compile + index * 0.14;
  const submit = times.submit + 0.3 + index * 0.08;
  return {
    x: sum(
      node.x,
      move(0, rowX - node.x, compile, compile + 1.1),
      move(0, COMMAND.x - rowX, submit, submit + 0.7),
    ),
    y: sum(
      node.y,
      move(0, rowY - node.y, compile, compile + 1.1),
      move(0, COMMAND.y - rowY, submit, submit + 0.7),
    ),
    width: sum(
      NODE.width,
      move(
        0,
        1100 - NODE.width,
        times.extend + index * 0.1,
        times.extend + 0.6 + index * 0.1,
        "out_back",
      ),
      move(0, COMMAND.width - 1100, submit, submit + 0.7),
    ),
    height: sum(NODE.height, move(0, COMMAND.height - NODE.height, submit, submit + 0.7)),
    unfold: move(0, 1, opens[name], opens[name] + 0.45, "out_back"),
    open: opens[name],
  };
}

/** Where a card shows a 0.1-scale view of the part of the frame it produces. */
export function iconPose(track: CardTrack): Pose {
  return { x: sum(track.x, ICON_X), y: sum(track.y, 21), scale: 0.1 };
}

export function card(draw: Drawing, track: CardTrack, title: string, accent: HexColor): void {
  const visible = gate(track.open, times.bar + 0.1);
  const width = product(track.width, track.unfold);
  const titleOpacity = product(
    appear(track.open + 0.2, track.open + 0.4),
    disappear(times.submit, times.submit + 0.3),
  );
  draw.shape({
    position: vector(sum(track.x, 8), sum(track.y, 8)),
    width,
    height: track.height,
    fill_paint: palette.ink,
    opacity: visible,
    motion_blur: 180,
  });
  draw.shape({
    position: vector(track.x, track.y),
    width,
    height: track.height,
    fill_paint: palette.paper,
    stroke_enabled: true,
    stroke_paint: palette.ink,
    stroke_width: 2,
    opacity: visible,
    motion_blur: 180,
  });
  draw.shape({
    position: vector(track.x, track.y),
    width: 10,
    height: track.height,
    fill_paint: accent,
    opacity: visible,
  });
  draw.text({
    content: title,
    font_family: fonts.mono,
    font_size: 22,
    position: vector(sum(track.x, 30), sum(track.y, 34)),
    opacity: titleOpacity,
  });
  const ports = product(
    appear(track.open + 0.3, track.open + 0.5),
    disappear(times.compile, times.compile + 0.4),
  );
  for (const side of [0, 1])
    draw.shape({
      geometry_kind: "ellipse",
      position: vector(
        sum(track.x, product(side, width), -8),
        sum(track.y, product(track.height, 0.5), -8),
      ),
      width: 16,
      height: 16,
      fill_paint: palette.paper,
      stroke_enabled: true,
      stroke_paint: palette.ink,
      stroke_width: 3,
      opacity: ports,
    });
}
