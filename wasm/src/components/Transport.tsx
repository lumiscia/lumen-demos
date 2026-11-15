import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import type { LumenPreviewRange } from "@lumiscia/lumen-react";
import { timecode } from "../lib/time.js";
import { Scrubber } from "./Scrubber.js";

export const rates = [0.25, 0.5, 1, 1.5, 2] as const;

interface TransportProps {
  readonly frame: number;
  readonly total: number;
  readonly fps: number;
  readonly playing: boolean;
  readonly disabled: boolean;
  readonly loop: boolean;
  readonly rate: number;
  readonly range: LumenPreviewRange | null;
  /** Null when there is no soundtrack to turn on. */
  readonly sound: boolean | null;
  readonly fullscreen: boolean;
  readonly stats: { readonly fps: number; readonly renderMs: number } | null;
  readonly onToggle: () => void;
  readonly onStep: (frames: number) => void;
  readonly onScrub: (frame: number) => void;
  readonly onScrubStart: () => void;
  readonly onScrubEnd: () => void;
  readonly onLoop: () => void;
  readonly onRate: (rate: number) => void;
  readonly onMarkIn: () => void;
  readonly onMarkOut: () => void;
  readonly onClearRange: () => void;
  readonly onSound: () => void;
  readonly onFullscreen: () => void;
}

function Control({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  readonly label: string;
  readonly active?: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="control"
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Transport(props: TransportProps) {
  const { frame, total, fps, playing, disabled, range, sound, stats } = props;
  return (
    <div className="transport">
      <Scrubber
        frame={frame}
        total={total}
        fps={fps}
        range={range}
        disabled={disabled}
        onScrub={props.onScrub}
        onScrubStart={props.onScrubStart}
        onScrubEnd={props.onScrubEnd}
      />
      <div className="transport-row">
        <div className="transport-group">
          <button
            type="button"
            className="control play"
            aria-label={playing ? "Pause (Space)" : "Play (Space)"}
            title={playing ? "Pause (Space)" : "Play (Space)"}
            disabled={disabled}
            onClick={props.onToggle}
          >
            {playing ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
          </button>
          <Control label="Previous frame (←)" disabled={disabled} onClick={() => props.onStep(-1)}>
            <ChevronLeft size={16} />
          </Control>
          <Control label="Next frame (→)" disabled={disabled} onClick={() => props.onStep(1)}>
            <ChevronRight size={16} />
          </Control>
          <output className="timecode">
            {timecode(frame, fps)}
            <span> / {timecode(total - 1, fps)}</span>
          </output>
          <output className="frame-count">
            F{String(frame).padStart(String(total).length, "0")}
          </output>
        </div>
        <div className="transport-group">
          {stats ? (
            <output className="stats" title="Frames shown in the last second, and render time">
              {stats.fps.toFixed(0)} fps<span>·</span>
              {stats.renderMs.toFixed(1)} ms
            </output>
          ) : null}
          <div className="range-controls">
            <button
              type="button"
              className="text-control"
              title="Mark in (I)"
              disabled={disabled}
              onClick={props.onMarkIn}
            >
              In
            </button>
            <button
              type="button"
              className="text-control"
              title="Mark out (O)"
              disabled={disabled}
              onClick={props.onMarkOut}
            >
              Out
            </button>
            {range ? (
              <button
                type="button"
                className="range-chip"
                title="Clear range (X)"
                onClick={props.onClearRange}
              >
                {timecode(range.in, fps)}–{timecode(range.out - 1, fps)}
                <X size={12} />
              </button>
            ) : null}
          </div>
          <label className="rate" title="Playback rate">
            <select
              value={props.rate}
              aria-label="Playback rate"
              onChange={(event) => props.onRate(Number(event.target.value))}
            >
              {rates.map((rate) => (
                <option key={rate} value={rate}>
                  {rate}×
                </option>
              ))}
            </select>
          </label>
          <Control label="Loop (L)" active={props.loop} onClick={props.onLoop}>
            <Repeat size={15} />
          </Control>
          {sound !== null ? (
            <Control
              label={sound ? "Mute the native soundtrack (M)" : "Play the native soundtrack (M)"}
              active={sound}
              onClick={props.onSound}
            >
              {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </Control>
          ) : null}
          <Control
            label={props.fullscreen ? "Exit full screen (F)" : "Full screen (F)"}
            onClick={props.onFullscreen}
          >
            {props.fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          </Control>
        </div>
      </div>
    </div>
  );
}
