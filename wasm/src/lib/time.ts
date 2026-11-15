/** `m:ss` for a length in frames. */
export function duration(frames: number, fps: number): string {
  const seconds = Math.round(frames / fps);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** `mm:ss:ff` for a frame, the frames counted within their second. */
export function timecode(frame: number, fps: number): string {
  const seconds = Math.floor(frame / fps);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}:${pad(frame % fps)}`;
}
