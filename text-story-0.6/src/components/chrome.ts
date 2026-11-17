import { nodes as n, type Num } from "@lumiscia/lumen-shared";

import { SANS, UI, W } from "../theme.js";
import type { Layer } from "./bubble.js";
import { FIELD, FIELD_TOP, HEADER, SIDE } from "./metrics.js";

/** A text node's top that centres capitals of `size` on `centre`, at the default line height. */
const capsOn = (centre: number, size: number): number => centre - 0.6 * size;

/** The contact bar: the round avatar with an initial, the name under it, and a hairline. */
export function header(name: string, initial: string, corner: Num): Layer[] {
  const avatarTop = HEADER.top;
  const nameSize = HEADER.name;
  return [
    n.shape({
      geometry_kind: "rectangle",
      width: W,
      height: HEADER.height,
      border_radius: corner,
      fill_paint: UI.bar,
    }),
    n.shape({
      geometry_kind: "rectangle",
      position: [0, HEADER.height / 2],
      width: W,
      height: HEADER.height / 2,
      fill_paint: UI.bar,
    }),
    n.shape({
      geometry_kind: "rectangle",
      position: [0, HEADER.height - HEADER.rule],
      width: W,
      height: HEADER.rule,
      fill_paint: UI.rule,
    }),
    n.shape({
      geometry_kind: "ellipse",
      position: [(W - HEADER.avatar) / 2, avatarTop],
      width: HEADER.avatar,
      height: HEADER.avatar,
      fill_paint: {
        type: "linear",
        start: [0.5, 0],
        end: [0.5, 1],
        stops: [
          [0, UI.avatarTop],
          [1, UI.avatarBottom],
        ],
      },
    }),
    n.text({
      content: initial,
      font_family: SANS,
      font_weight: 500,
      font_size: HEADER.avatar * 0.46,
      color: UI.onBlue,
      position: [0, capsOn(avatarTop + HEADER.avatar / 2, HEADER.avatar * 0.46)],
      max_width: W,
      alignment_horizontal: "center",
    }),
    n.text({
      content: name,
      font_family: SANS,
      font_weight: 400,
      font_size: nameSize,
      color: UI.text,
      position: [0, avatarTop + HEADER.avatar + 0.3 * nameSize],
      max_width: W,
      alignment_horizontal: "center",
    }),
  ];
}

/** The empty message field along the bottom. */
export function field(): Layer[] {
  return [
    n.shape({
      geometry_kind: "rectangle",
      position: [SIDE, FIELD_TOP],
      width: W - 2 * SIDE,
      height: FIELD.height,
      border_radius: FIELD.height / 2,
      fill_paint: UI.screen,
      stroke_enabled: true,
      stroke_paint: UI.field,
      stroke_width: FIELD.stroke,
    }),
    n.text({
      content: "Message",
      font_family: SANS,
      font_weight: 400,
      font_size: FIELD.hint,
      color: UI.hint,
      position: [SIDE + FIELD.inset, capsOn(FIELD_TOP + FIELD.height / 2, FIELD.hint)],
    }),
  ];
}
