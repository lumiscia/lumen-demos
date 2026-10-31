import { useEffect, useRef, useState } from "react";
import type { DemoDefinition } from "../../shared/demo.js";
import { usePreview } from "../preview/use-preview.js";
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

export function Viewer({ demo }: { readonly demo: DemoDefinition }) {
  const [playing, setPlaying] = useState(false);
  const [artifact, setArtifact] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const preview = usePreview(demo, playing && !artifact);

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
    setPlaying(false);
    if (video.current) video.current.currentTime = frame / demo.fps;
    await preview.seek(frame);
  };

  useEffect(() => {
    window.__lumenDemo = {
      id: demo.id,
      ready: preview.ready,
      frame: preview.frame,
      error: preview.error,
      seek,
    };
    return () => {
      delete window.__lumenDemo;
    };
  });

  useEffect(() => {
    if (!video.current) return;
    if (playing) void video.current.play().catch(() => setPlaying(false));
    else video.current.pause();
  }, [playing]);

  useEffect(() => {
    const element = video.current;
    if (!artifact || !element || !playing) return;
    let handle = 0;
    let stopped = false;
    const next = (_now: number, metadata: VideoFrameCallbackMetadata) => {
      void preview
        .seek(Math.round(metadata.mediaTime * demo.fps))
        .catch(() => setPlaying(false))
        .finally(() => {
          if (!stopped) handle = element.requestVideoFrameCallback(next);
        });
    };
    handle = element.requestVideoFrameCallback(next);
    return () => {
      stopped = true;
      element.cancelVideoFrameCallback(handle);
    };
  }, [artifact, playing, demo, preview.seek]);

  return (
    <section className="viewer">
      <div className={`surfaces ${artifact ? "paired" : ""}`}>
        <figure>
          <figcaption>WASM preview</figcaption>
          <div className="surface">
            <canvas
              ref={preview.canvas}
              width={demo.width}
              height={demo.height}
              data-canvas="lumen"
            />
            {!preview.ready && !preview.error ? (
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
        frame={preview.frame}
        total={demo.durationSeconds * demo.fps}
        fps={demo.fps}
        playing={playing}
        disabled={!preview.ready}
        onToggle={() => setPlaying(!playing)}
        onSeek={(frame) => {
          void seek(frame);
        }}
      />
      {preview.error ? (
        <pre className="error" role="alert">
          {preview.error}
        </pre>
      ) : null}
    </section>
  );
}
