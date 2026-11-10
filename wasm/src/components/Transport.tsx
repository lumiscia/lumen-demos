interface TransportProps {
  readonly frame: number;
  readonly total: number;
  readonly fps: number;
  readonly playing: boolean;
  readonly disabled: boolean;
  readonly onToggle: () => void;
  readonly onSeek: (frame: number) => void;
}

export function Transport({
  frame,
  total,
  fps,
  playing,
  disabled,
  onToggle,
  onSeek,
}: TransportProps) {
  return (
    <div className="transport">
      <button type="button" disabled={disabled} onClick={onToggle}>
        {playing ? "Pause" : "Play"}
      </button>
      <input
        aria-label="Frame"
        type="range"
        min="0"
        max={total - 1}
        value={frame}
        disabled={disabled}
        onChange={(event) => onSeek(Number(event.target.value))}
      />
      <output>
        {(frame / fps).toFixed(2)} / {(total / fps).toFixed(0)} s{" "}
        <span>{String(frame).padStart(4, "0")}</span>
      </output>
    </div>
  );
}
