import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AssetGate, click, soundtrack } from "./lib/assets.js";
import { Reel } from "./demos/reel.js";
import { Comparison } from "./scenes/comparison.js";
import { Computer } from "./scenes/computer/monitor.js";
import { Price, Source, Specs } from "./scenes/end.js";
import { Finish } from "./scenes/finish.js";
import { Unbox } from "./scenes/unbox.js";
import {
  arcadeStart,
  boxStart,
  comparisonBeats,
  editorStart,
  endBeat,
  firstBeat,
  frameAt,
  framesPerBeat,
  outroBeats,
  outroStart,
  reelEnd,
  reelStart,
  runClick,
  setupStart,
  startBeat,
} from "./timing.js";

function Clocked({ start, render }: { start: number; render: (beat: number) => ReactNode }) {
  return render(start + useCurrentFrame() / framesPerBeat);
}

/** One shot of the film between two beats, given the film beat as it plays. */
function Cut({
  from,
  to,
  render,
}: {
  from: number;
  to: number;
  render: (beat: number) => ReactNode;
}) {
  return (
    <Sequence
      from={frameAt(from)}
      durationInFrames={frameAt(to) - frameAt(from)}
      name={render.name}
    >
      <Clocked start={from} render={render} />
    </Sequence>
  );
}

// The cuts as the Lumen package's film.ts switches them.
const cuts: readonly [number, (beat: number) => ReactNode][] = [
  [boxStart, (beat) => <Unbox beat={beat} />],
  [setupStart, (beat) => <Computer beat={beat} />],
  [reelStart, (beat) => <Reel beat={beat} />],
  [reelEnd, (beat) => <Comparison beat={beat} />],
  [outroStart, (beat) => <Specs beat={beat} start={outroStart} />],
  [outroStart + 4, (beat) => <Source beat={beat} start={outroStart + 4} />],
  [outroStart + 8, (beat) => <Price beat={beat} start={outroStart + 8} />],
];

/**
 * A section of the score placed on the film's beat clock: `length` beats of the WAV from beat
 * `source`, starting at film beat `at`. Parts before the export's first frame are trimmed.
 */
function Clip({ at, source, length }: { at: number; source: number; length: number }) {
  const skip = Math.max(0, firstBeat - at);
  return (
    <Sequence from={frameAt(at + skip)} durationInFrames={(length - skip) * framesPerBeat}>
      <Audio
        src={staticFile(soundtrack)}
        trimBefore={(source + skip) * framesPerBeat}
        durationInFrames={(length - skip) * framesPerBeat}
      />
    </Sequence>
  );
}

/** The score's pickup under the editor, the click on Run and the flight theme reprised for the race. */
function Soundtrack() {
  const editorBeats = arcadeStart - editorStart;
  return (
    <>
      <Clip at={0} source={editorBeats} length={editorStart} />
      <Clip at={editorStart} source={boxStart} length={editorBeats} />
      <Clip at={arcadeStart} source={arcadeStart} length={reelEnd - arcadeStart} />
      <Clip at={reelEnd} source={startBeat("TEXT MASKS")} length={comparisonBeats} />
      <Clip at={outroStart} source={reelEnd} length={outroBeats} />
      <Sequence from={frameAt(runClick)} durationInFrames={2}>
        <Audio src={staticFile(click)} volume={0.42} />
      </Sequence>
    </>
  );
}

export function Film() {
  const beat = firstBeat + useCurrentFrame() / framesPerBeat;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <AssetGate>
        <Finish beat={beat}>
          {cuts.map(([from, render], i) => (
            <Cut key={from} from={from} to={cuts[i + 1]?.[0] ?? endBeat} render={render} />
          ))}
        </Finish>
      </AssetGate>
      <Soundtrack />
    </AbsoluteFill>
  );
}
