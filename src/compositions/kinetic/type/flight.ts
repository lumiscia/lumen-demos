import type { Composition, NodeInput } from "@lumiscia/lumen-shared";

export type FlightPose = readonly [
  frame: number,
  x: number,
  y: number,
  scale: number,
  rotation: number,
];

type Channel = 1 | 2 | 3 | 4;
type TextParams = NonNullable<NodeInput<"text">["params"]>;

export function registerFlight(composition: Composition): void {
  composition.addFunction({
    signature: "flight_segment(distance, entry, exit, phase)",
    body:
      "=(3 * phase * phase - 2 * phase * phase * phase) * distance + " +
      "(phase * phase * phase - 2 * phase * phase + phase) * entry + " +
      "(phase * phase * phase - phase * phase) * exit",
  });
}

function velocity(poses: readonly FlightPose[], index: number, channel: Channel): number {
  const current = poses[index]!;
  const previous = poses[index - 1];
  const next = poses[index + 1];
  if (!previous) return next ? (next[channel] - current[channel]) / (next[0] - current[0]) : 0;
  if (!next) return (current[channel] - previous[channel]) / (current[0] - previous[0]);

  const before = current[0] - previous[0];
  const after = next[0] - current[0];
  const incoming = (current[channel] - previous[channel]) / before;
  const outgoing = (next[channel] - current[channel]) / after;
  if (incoming * outgoing <= 0) return 0;
  const firstWeight = 2 * after + before;
  const secondWeight = after + 2 * before;
  return (firstWeight + secondWeight) / (firstWeight / incoming + secondWeight / outgoing);
}

function number(value: number): string {
  return String(Math.round(value * 100_000) / 100_000);
}

// Monotone Hermite segments preserve velocity through the readable beats.
function channel(poses: readonly FlightPose[], component: Channel, offset: number): string {
  const first = poses[0];
  if (!first) throw new Error("A word flight needs at least one pose.");
  return poses.slice(1).reduce((expression, end, index) => {
    const start = poses[index]!;
    const duration = end[0] - start[0];
    if (duration <= 0) throw new Error("Word flight frames must increase.");
    const distance = end[component] - start[component];
    if (distance === 0) return expression;
    const entry = velocity(poses, index, component) * duration;
    const exit = velocity(poses, index + 1, component) * duration;
    return (
      expression +
      ` + flight_segment(${number(distance)}, ${number(entry)}, ${number(exit)}, ` +
      `clamp((frame - (${start[0] + offset})) / ${duration}, 0, 1))`
    );
  }, String(first[component]));
}

export function flight(
  poses: readonly FlightPose[],
  offset = 0,
): Pick<TextParams, "position" | "scale" | "rotation"> {
  const scale = channel(poses, 3, offset);
  return {
    position: `=vec2(${channel(poses, 1, offset)}, ${channel(poses, 2, offset)})` as const,
    scale: `=vec2(${scale}, ${scale})` as const,
    rotation: `=${channel(poses, 4, offset)}` as const,
  };
}

export function visible(start: number, end: number, fade = 2): `=${string}` {
  return `=tween(0, 1, ${start}, ${fade}) * (1 - tween(0, 1, ${end - fade}, ${fade}))`;
}
