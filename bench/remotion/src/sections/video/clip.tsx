import type { CSSProperties } from "react";
import { OffthreadVideo, Sequence, staticFile } from "remotion";
import { spec } from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";

/** One run of a source, covering its parent, on screen for the run's frames. */
export function Clip({ run, style = {} }: { run: Run; style?: CSSProperties }) {
  return (
    <Sequence from={run.start} durationInFrames={run.frames} style={style}>
      <OffthreadVideo
        src={staticFile(`media/${run.file}`)}
        trimBefore={run.from * spec.fps}
        playbackRate={run.rate}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </Sequence>
  );
}
