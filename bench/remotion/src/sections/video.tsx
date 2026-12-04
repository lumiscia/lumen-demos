import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  background,
  colors,
  overlays,
  pip,
  spec,
} from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import { Fonts } from "../fonts.js";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const cover: CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

/** One run of a source in a sequence, its time starting from the sequence's first frame. */
function RunOf({ run }: { run: Run }) {
  return (
    <Sequence from={run.start} durationInFrames={run.frames}>
      <OffthreadVideo
        src={staticFile(`media/${run.file}`)}
        trimBefore={run.from * spec.fps}
        playbackRate={run.rate}
        muted
        style={cover}
      />
    </Sequence>
  );
}

function PictureInPicture() {
  const frame = useCurrentFrame();
  const { x, y, width, height, radius, enter } = pip;
  const left = interpolate(frame, [enter.start, enter.start + enter.frames], [enter.fromX, x], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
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
      {pip.runs.map((run) => (
        <RunOf key={run.start} run={run} />
      ))}
    </div>
  );
}

export function Video() {
  const frame = useCurrentFrame();
  const { scrim, bar, titles, title, disc } = overlays;
  const fade = background.crossfade;
  const crossfade = interpolate(frame, [fade.start, fade.start + fade.frames], [0, 1], clamp);
  const grow = interpolate(frame, [bar.start, bar.start + bar.frames], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const discX = interpolate(frame, [0, spec.frames], [disc.fromX, disc.toX], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink, overflow: "hidden" }}>
      <Fonts />
      <RunOf run={background.street} />
      <AbsoluteFill style={{ opacity: crossfade }}>
        <RunOf run={background.serum} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: scrim.x,
          top: scrim.y,
          width: scrim.width,
          height: scrim.height,
          backgroundColor: scrim.color,
          opacity: scrim.opacity,
        }}
      />
      <PictureInPicture />
      <div
        style={{
          position: "absolute",
          left: bar.x,
          top: bar.y,
          width: bar.width,
          height: bar.height,
          backgroundColor: bar.color,
          transform: `scaleX(${grow})`,
          transformOrigin: "0 0",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: discX,
          top: disc.y,
          width: disc.size,
          height: disc.size,
          borderRadius: "50%",
          backgroundColor: disc.color,
        }}
      />
      {titles.map(({ content, fadeIn }) => (
        <div
          key={content}
          style={{
            position: "absolute",
            left: title.x,
            top: title.y,
            color: title.color,
            fontFamily: `'${title.font}'`,
            fontSize: title.size,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            opacity: fadeIn ? crossfade : 1 - crossfade,
          }}
        >
          {content}
        </div>
      ))}
    </AbsoluteFill>
  );
}
