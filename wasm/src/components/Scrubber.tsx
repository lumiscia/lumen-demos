import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { LumenPreviewRange } from "@lumiscia/lumen-react";
import { timecode } from "../lib/time.js";

interface ScrubberProps {
  readonly frame: number;
  readonly total: number;
  readonly fps: number;
  readonly range: LumenPreviewRange | null;
  readonly disabled: boolean;
  readonly onScrub: (frame: number) => void;
  readonly onScrubStart: () => void;
  readonly onScrubEnd: () => void;
}

export function Scrubber({
  frame,
  total,
  fps,
  range,
  disabled,
  onScrub,
  onScrubStart,
  onScrubEnd,
}: ScrubberProps) {
  const track = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const last = Math.max(total - 1, 1);

  const frameAt = (event: PointerEvent) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return 0;
    const ratio = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    return Math.round(ratio * last);
  };
  const percent = (value: number) => `${(value / last) * 100}%`;

  return (
    <div
      ref={track}
      className="scrubber"
      role="slider"
      tabIndex={-1}
      aria-label="Playhead"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={frame}
      aria-valuetext={timecode(frame, fps)}
      aria-disabled={disabled}
      data-dragging={dragging || undefined}
      onPointerDown={(event) => {
        if (disabled || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
        onScrubStart();
        onScrub(frameAt(event));
      }}
      onPointerMove={(event) => {
        if (disabled) return;
        const at = frameAt(event);
        setHover(at);
        if (dragging) onScrub(at);
      }}
      onPointerUp={() => {
        if (!dragging) return;
        setDragging(false);
        onScrubEnd();
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div className="scrubber-track">
        {range ? (
          <div
            className="scrubber-range"
            style={{ left: percent(range.in), width: percent(range.out - 1 - range.in) }}
          />
        ) : null}
        <div className="scrubber-fill" style={{ width: percent(frame) }} />
      </div>
      <div className="scrubber-thumb" style={{ left: percent(frame) }} />
      {hover !== null ? (
        <div className="scrubber-tip" style={{ left: percent(hover) }}>
          {timecode(hover, fps)}
        </div>
      ) : null}
    </div>
  );
}
