import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Player, createLumenPreview, useLumenPreview } from "@lumiscia/lumen-react";
import type { LumenPreviewTimeUpdate } from "@lumiscia/lumen-react";
import type { Demo, Timeline } from "@lumen-demos/tooling";
import type { LumenComposition } from "@lumiscia/lumen-shared";
import { Transport } from "./Transport.js";

declare global {
  interface Window {
    __lumenDemo?: {
      readonly id: string;
      readonly ready: boolean;
      readonly frame: number;
      readonly error: string | null;
      readonly seek: (frame: number) => Promise<void>;
    };
  }
}

interface ViewerProps {
  readonly demo: Demo;
  readonly composition: LumenComposition;
  readonly time: Timeline;
}

/** How far the native video may drift from the preview before it is moved back, in seconds. */
const DRIFT = 0.15;

export function Viewer({ demo, composition, time }: ViewerProps) {
  const preview = useMemo(createLumenPreview, []);
  const state = useLumenPreview(preview);
  const fonts = useMemo(
    () => Object.fromEntries(demo.fonts.map(({ family, url }) => [family, url.href])),
    [demo],
  );
  const [artifact, setArtifact] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    void preview.seek(Number(new URLSearchParams(location.search).get("frame") ?? 0));
  }, [preview]);

  useEffect(() => {
    const abort = new AbortController();
    void fetch(`/renders/${demo.id}.mp4`, { method: "HEAD", signal: abort.signal })
      .then((response) => {
        setArtifact(
          response.ok && (response.headers.get("content-type")?.startsWith("video/") ?? false),
        );
      })
      .catch(() => {});
    return () => abort.abort();
  }, [demo]);

  const seek = async (frame: number) => {
    preview.pause();
    if (video.current) video.current.currentTime = frame / time.fps;
    await preview.seek(frame);
    await preview.whenReady();
  };

  useEffect(() => {
    window.__lumenDemo = {
      id: demo.id,
      ready: state.isLoaded,
      frame: state.frame,
      error: state.error,
      seek,
    };
    return () => {
      delete window.__lumenDemo;
    };
  });

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (state.isPlaying) void element.play().catch(() => {});
    else element.pause();
  }, [state.isPlaying, artifact]);

  const follow = useCallback(({ timeMs }: LumenPreviewTimeUpdate) => {
    const element = video.current;
    if (element && !element.paused && Math.abs(element.currentTime - timeMs / 1000) > DRIFT)
      element.currentTime = timeMs / 1000;
  }, []);

  return (
    <section className="viewer">
      <div className={`surfaces ${artifact ? "paired" : ""}`}>
        <figure>
          <figcaption>WASM preview</figcaption>
          <div className="surface">
            <Player
              preview={preview}
              composition={composition}
              fonts={fonts}
              loop
              logLevel="error"
              onTimeUpdate={follow}
              className="preview"
            />
            {!state.isLoaded && !state.error ? (
              <div className="loading">Loading renderer…</div>
            ) : null}
          </div>
        </figure>
        {artifact ? (
          <figure>
            <figcaption>Native render</figcaption>
            <div className="surface">
              <video
                ref={video}
                src={`/renders/${demo.id}.mp4`}
                playsInline
                muted
                loop
                preload="auto"
              />
            </div>
          </figure>
        ) : null}
      </div>
      <Transport
        frame={state.frame}
        total={time.frames}
        fps={time.fps}
        playing={state.isPlaying}
        disabled={!state.isLoaded}
        onToggle={() => (state.isPlaying ? preview.pause() : preview.play())}
        onSeek={(frame) => {
          void seek(frame);
        }}
      />
      {state.error ? (
        <pre className="error" role="alert">
          {state.error}
        </pre>
      ) : null}
    </section>
  );
}
