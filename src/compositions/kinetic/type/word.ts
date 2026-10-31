import type { Composition, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { text } from "../../../shared/graph/scene.js";
import { flight, visible, type FlightPose } from "./flight.js";

type TextParams = NonNullable<NodeInput<"text">["params"]>;

export interface FlyingWord {
  readonly content: string;
  readonly size: number;
  readonly poses: readonly FlightPose[];
  readonly family?: string;
  readonly weight?: number;
  readonly tracking?: number;
  readonly color?: TextParams["color"];
  readonly offset?: number;
}

export function word(composition: Composition, options: FlyingWord) {
  const { poses, offset = 0 } = options;
  const first = poses[0];
  const last = poses[poses.length - 1];
  if (!first || !last) throw new Error("A flying word needs a trajectory.");
  return text(composition, {
    content: options.content,
    font_family: options.family ?? fonts.serif,
    font_size: options.size,
    font_weight: options.weight ?? 400,
    letter_spacing: options.tracking ?? -3,
    color: options.color ?? palette.ink,
    render_mode: "msdf",
    ...flight(poses, offset),
    opacity: visible(first[0] + offset, last[0] + offset),
    motion_blur: 180,
  });
}
