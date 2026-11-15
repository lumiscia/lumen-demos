import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Check, Copy } from "lucide-react";
import { Player, createLumenPreview, useLumenPreview } from "@lumiscia/lumen-react";
import type {
  LumenPreviewRange,
  LumenPreviewStats,
  LumenPreviewTimeUpdate,
} from "@lumiscia/lumen-react";
import type { Demo, Timeline } from "@lumen-demos/tooling";
import type { LumenComposition } from "@lumiscia/lumen-shared";
import { Transport, rates } from "./Transport.js";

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

export const modes = [
  { id: "wasm", label: "WASM" },
  { id: "split", label: "Side by side" },
  { id: "wipe", label: "Wipe" },
  { id: "difference", label: "Difference" },
] as const;
export type Mode = (typeof modes)[number]["id"];

interface ViewerProps {
  readonly demo: Demo;
  readonly composition: LumenComposition;
  readonly time: Timeline;
  readonly mode: Mode;
  readonly onMode: (mode: Mode) => void;
}

interface NativeRender {
  readonly url: string;
  readonly audio: boolean;
}

/** How far the native video may drift from the preview before it is moved back, in seconds. */
const DRIFT = 0.15;

function useNativeRender(id: string): NativeRender | null {
  const [render, setRender] = useState<NativeRender | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    const url = `/renders/${id}.mp4`;
    void fetch(url, { method: "HEAD", signal: abort.signal })
      .then((response) => {
        if (!response.ok || !response.headers.get("content-type")?.startsWith("video/")) return;
        setRender({ url, audio: response.headers.get("x-has-audio") === "1" });
      })
      .catch(() => {});
    return () => abort.abort();
  }, [id]);
  return render;
}

export function Viewer({ demo, composition, time, mode: requested, onMode }: ViewerProps) {
  const preview = useMemo(createLumenPreview, []);
  const state = useLumenPreview(preview);
  const fonts = useMemo(
    () => Object.fromEntries(demo.fonts.map(({ family, url }) => [family, url.href])),
    [demo],
  );
  const native = useNativeRender(demo.id);
  const mode: Mode = native ? requested : "wasm";
  const [loop, setLoop] = useState(true);
  const [rate, setRate] = useState(1);
  const [sound, setSound] = useState(false);
  const [range, setRange] = useState<LumenPreviewRange | null>(null);
  const [wipe, setWipe] = useState(0.5);
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<{ fps: number; renderMs: number } | null>(null);
  const latestStats = useRef<LumenPreviewStats | null>(null);
  const resume = useRef(false);
  const video = useRef<HTMLVideoElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const live = useRef(state);
  live.current = state;

  const placeVideo = useCallback(
    (frame: number) => {
      // The middle of the frame, so the decoder never lands on the previous one.
      if (video.current) video.current.currentTime = (frame + 0.5) / time.fps;
    },
    [time.fps],
  );

  const seek = useCallback(
    async (frame: number) => {
      const target = Math.min(Math.max(Math.round(frame), 0), time.frames - 1);
      preview.pause();
      placeVideo(target);
      await preview.seek(target);
      await preview.whenReady();
    },
    [preview, placeVideo, time.frames],
  );

  useEffect(() => {
    void seek(Number(new URLSearchParams(location.search).get("frame") ?? 0));
  }, [seek]);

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
    else {
      element.pause();
      placeVideo(live.current.frame);
    }
  }, [state.isPlaying, native, placeVideo]);

  useEffect(() => {
    if (video.current) video.current.playbackRate = rate;
  }, [rate, native]);

  useEffect(() => {
    if (!state.isPlaying) return;
    const timer = setInterval(() => {
      const sample = latestStats.current;
      if (sample) setStats({ fps: sample.actualFps, renderMs: sample.renderMs });
    }, 250);
    return () => clearInterval(timer);
  }, [state.isPlaying]);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === card.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  const follow = useCallback(({ timeMs }: LumenPreviewTimeUpdate) => {
    const element = video.current;
    if (element && !element.paused && Math.abs(element.currentTime - timeMs / 1000) > DRIFT)
      element.currentTime = timeMs / 1000;
  }, []);

  const toggle = useCallback(() => {
    if (live.current.isPlaying) preview.pause();
    else preview.play();
  }, [preview]);
  const step = useCallback((frames: number) => void seek(live.current.frame + frames), [seek]);
  const markIn = useCallback(() => {
    const at = live.current.frame;
    setRange((current) => ({
      in: at,
      out: current && current.out > at ? current.out : time.frames,
    }));
  }, [time.frames]);
  const markOut = useCallback(() => {
    const at = live.current.frame + 1;
    setRange((current) => ({ in: current && current.in < at ? current.in : 0, out: at }));
  }, []);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void card.current?.requestFullscreen();
  }, []);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (target?.closest("input, select, textarea, [contenteditable]")) return;
      const second = live.current.totalFrames > 0 ? time.fps : 1;
      const actions: Record<string, () => void> = {
        " ": toggle,
        k: toggle,
        ArrowLeft: () => step(event.shiftKey ? -second : -1),
        ArrowRight: () => step(event.shiftKey ? second : 1),
        Home: () => void seek(range?.in ?? 0),
        End: () => void seek((range?.out ?? time.frames) - 1),
        i: markIn,
        o: markOut,
        x: () => setRange(null),
        l: () => setLoop((value) => !value),
        m: () => native?.audio && setSound((value) => !value),
        f: toggleFullscreen,
        ",": () => setRate((value) => rates[Math.max(rates.indexOf(value as never) - 1, 0)] ?? 1),
        ".": () =>
          setRate(
            (value) => rates[Math.min(rates.indexOf(value as never) + 1, rates.length - 1)] ?? 1,
          ),
      };
      modes.forEach((entry, index) => {
        if (native || entry.id === "wasm") actions[String(index + 1)] = () => onMode(entry.id);
      });
      const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!action || !live.current.isLoaded) return;
      event.preventDefault();
      action();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [toggle, step, seek, markIn, markOut, toggleFullscreen, onMode, native, range, time]);

  const command = `pnpm capture ${demo.id} --frame ${state.frame}`;
  const copy = () => {
    void navigator.clipboard?.writeText(command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };

  const media = state.media.pending + state.media.ready;
  const status = state.error
    ? null
    : !state.isLoaded
      ? media > 0
        ? `Loading media ${state.media.ready} / ${media}`
        : "Starting renderer"
      : null;

  return (
    <section className="viewer">
      <div className="viewer-bar">
        <div className="segmented" role="radiogroup" aria-label="View">
          {modes.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              role="radio"
              aria-checked={mode === entry.id}
              disabled={!native && entry.id !== "wasm"}
              title={`${entry.label} (${index + 1})`}
              onClick={() => onMode(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <button type="button" className="command" onClick={copy} title="Copy the capture command">
          <code>{command}</code>
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
      </div>
      <div className="player" ref={card} data-fullscreen={fullscreen || undefined}>
        <div
          className="stage"
          data-mode={mode}
          style={
            {
              "--wipe": wipe,
              "--aspect": `${time.width} / ${time.height}`,
            } as CSSProperties
          }
        >
          <figure className="pane">
            <figcaption>
              <span className="dot wasm" />
              WASM preview
            </figcaption>
            <div className="surface">
              <Player
                preview={preview}
                composition={composition}
                fonts={fonts}
                loop={loop}
                rate={rate}
                range={range}
                logLevel="error"
                onTimeUpdate={follow}
                onStats={(sample) => {
                  latestStats.current = sample;
                }}
                className="preview"
              />
              {status ? (
                <div className="overlay">
                  <span className="spinner" />
                  {status}
                </div>
              ) : null}
              {state.error ? (
                <div className="overlay error" role="alert">
                  <strong>
                    {state.errorCode === "webgpu_unavailable"
                      ? "This browser has no WebGPU"
                      : "The preview failed"}
                  </strong>
                  <pre>{state.error}</pre>
                </div>
              ) : null}
            </div>
          </figure>
          {native ? (
            <figure className="pane native">
              <figcaption>
                <span className="dot" />
                Native render
              </figcaption>
              <div className="surface">
                <video
                  ref={video}
                  src={native.url}
                  playsInline
                  muted={!sound}
                  loop={loop}
                  preload="auto"
                  onLoadedMetadata={() => placeVideo(live.current.frame)}
                />
              </div>
            </figure>
          ) : null}
          {mode === "wipe" ? (
            <div
              className="wipe"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                const box = event.currentTarget.getBoundingClientRect();
                setWipe(Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1));
              }}
              onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const box = event.currentTarget.getBoundingClientRect();
                setWipe(Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1));
              }}
            >
              <div className="wipe-handle" />
            </div>
          ) : null}
        </div>
        <Transport
          frame={state.frame}
          total={time.frames}
          fps={time.fps}
          playing={state.isPlaying}
          disabled={!state.isLoaded}
          loop={loop}
          rate={rate}
          range={range}
          sound={native?.audio ? sound : null}
          fullscreen={fullscreen}
          stats={stats}
          onToggle={toggle}
          onStep={step}
          onScrub={(frame) => void seek(frame)}
          onScrubStart={() => {
            resume.current = live.current.isPlaying;
          }}
          onScrubEnd={() => {
            if (resume.current) preview.play();
          }}
          onLoop={() => setLoop((value) => !value)}
          onRate={setRate}
          onMarkIn={markIn}
          onMarkOut={markOut}
          onClearRange={() => setRange(null)}
          onSound={() => setSound((value) => !value)}
          onFullscreen={toggleFullscreen}
        />
      </div>
    </section>
  );
}
