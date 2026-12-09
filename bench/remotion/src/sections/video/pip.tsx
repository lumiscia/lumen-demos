import { Easing, interpolate, useCurrentFrame } from "remotion";
import { pip } from "@lumen-demos/bench-workload/sections/video";
import { Clip } from "./clip.js";

/** The rounded portrait panel that slides in from the right and cuts between runs. */
export function PictureInPicture() {
  const { x, y, width, height, radius, enter, runs } = pip;
  const left = interpolate(
    useCurrentFrame(),
    [enter.start, enter.start + enter.frames],
    [enter.fromX, x],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: y,
        width,
        height,
        borderRadius: radius,
        overflow: "hidden",
        transform: `translateX(${left}px)`,
      }}
    >
      {runs.map((run) => (
        <Clip key={run.start} run={run} />
      ))}
    </div>
  );
}
