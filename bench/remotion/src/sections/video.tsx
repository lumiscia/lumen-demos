import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { background, colors, overlays, sample } from "@lumen-demos/bench-workload/sections/video";
import { box, circle } from "../css.js";
import { Fonts } from "../fonts.js";
import { Clip } from "./video/clip.js";
import { PictureInPicture } from "./video/pip.js";

const { crossfade, runs } = background;

/** How far run `index` has faded in over the one before it; the first run is always visible. */
function fadeIn(index: number, frame: number): number {
  const run = runs[index];
  if (run === undefined) return 0;
  if (index === 0) return 1;
  return interpolate(frame, [run.start, run.start + crossfade], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

export function Video() {
  const frame = useCurrentFrame();
  const { scrim, bar, title, disc } = overlays;
  const grow = interpolate(frame, [bar.start, bar.start + bar.frames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink, overflow: "hidden" }}>
      <Fonts />
      {runs.map((run, index) => (
        <Clip key={run.start} run={run} style={{ opacity: fadeIn(index, frame) }} />
      ))}
      <div
        style={{
          ...box(scrim.x, scrim.y, scrim.width, scrim.height),
          backgroundColor: scrim.color,
          opacity: scrim.opacity,
        }}
      />
      <PictureInPicture />
      <div
        style={{
          ...box(bar.x, bar.y, bar.width, bar.height),
          backgroundColor: bar.color,
          transform: `scaleX(${grow})`,
          transformOrigin: "0 0",
        }}
      />
      <div style={circle(sample(disc.x, frame), disc.y, disc.size, disc.color)} />
      {runs.map((run, index) => (
        <div
          key={run.title}
          style={{
            position: "absolute",
            left: title.x,
            top: title.y,
            color: title.color,
            fontFamily: `'${title.font}'`,
            fontSize: title.size,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            opacity: fadeIn(index, frame) * (1 - fadeIn(index + 1, frame)),
          }}
        >
          {run.title}
        </div>
      ))}
    </AbsoluteFill>
  );
}
