import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  compile,
  motion,
  palette,
  paper,
  roundedRadius,
  shapes,
  size,
  spec,
} from "@lumen-demos/bench-workload/sections/scale";
import type { Channel, Kind } from "@lumen-demos/bench-workload/sections/scale";

const channel = Object.fromEntries(
  Object.entries(motion).map(([name, term]) => [name, compile(term)]),
) as Record<Channel, ReturnType<typeof compile>>;
const radius: Record<Kind, number | string> = {
  rectangle: 0,
  rounded: roundedRadius,
  ellipse: "50%",
};

/** Each shape is a centred element whose transform, opacity and colour are set every frame. */
export function Scale() {
  const time = useCurrentFrame() / spec.fps;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: paper }}>
      {shapes.map((shape, index) => {
        const bindings = { ...shape.data, time };
        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: -size / 2,
              top: -size / 2,
              width: size,
              height: size,
              borderRadius: radius[shape.kind],
              backgroundColor: palette[channel.colorIndex(bindings)],
              opacity: channel.opacity(bindings),
              transform: `translate(${channel.x(bindings)}px,${channel.y(bindings)}px) rotate(${channel.rotation(bindings)}deg) scale(${channel.scaleX(bindings)},${channel.scaleY(bindings)})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}
