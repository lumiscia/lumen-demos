import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { LumenPreviewController } from "@lumiscia/lumen-preview";
import type { Demo, Timeline } from "@lumen-demos/tooling";
import type { LumenComposition } from "@lumiscia/lumen-shared";
import { createController } from "./runtime.js";

export interface PreviewHandle {
  readonly canvas: RefObject<HTMLCanvasElement | null>;
  readonly frame: number;
  readonly ready: boolean;
  readonly error: string | null;
  readonly seek: (frame: number) => Promise<void>;
}

export function usePreview(
  demo: Demo,
  composition: LumenComposition,
  time: Timeline,
  playing: boolean,
): PreviewHandle {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<LumenPreviewController | null>(null);
  const rendering = useRef<Promise<void>>(Promise.resolve());
  const current = useRef(0);
  const [frame, setFrame] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const seek = useCallback(
    async (requested: number) => {
      const next = Math.max(0, Math.min(time.frames - 1, Math.round(requested)));
      current.current = next;
      const active = controller.current;
      const element = canvas.current;
      if (!active || !element) return;
      const job = rendering.current
        .catch(() => {})
        .then(async () => {
          if (controller.current !== active) return;
          active.setFrame(next);
          await active.renderNowAsync(element);
          setFrame(next);
        });
      rendering.current = job;
      await job;
    },
    [time],
  );

  useEffect(() => {
    let disposed = false;
    let owned: LumenPreviewController | null = null;
    setReady(false);
    setError(null);
    current.current = 0;
    rendering.current = Promise.resolve();
    void createController(JSON.stringify(composition), demo.fonts)
      .then(async (next) => {
        if (disposed) {
          next.clear();
          return;
        }
        owned = next;
        controller.current = next;
        const initial = Number(new URLSearchParams(location.search).get("frame") ?? 0);
        await seek(initial);
        if (!disposed) setReady(true);
      })
      .catch((cause: unknown) => {
        if (!disposed) setError(cause instanceof Error ? cause.message : String(cause));
      });
    return () => {
      disposed = true;
      controller.current = null;
      void rendering.current.finally(() => owned?.clear());
    };
  }, [demo, composition, seek]);

  useEffect(() => {
    if (!ready || !playing) return;
    let cancelled = false;
    let raf = 0;
    const start = performance.now();
    const origin = current.current;
    const tick = async (now: number) => {
      if (cancelled) return;
      const next = (origin + Math.floor(((now - start) * time.fps) / 1000)) % time.frames;
      try {
        if (next !== current.current) await seek(next);
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : String(cause));
        return;
      }
      if (!cancelled)
        raf = requestAnimationFrame((time) => {
          void tick(time);
        });
    };
    raf = requestAnimationFrame((time) => {
      void tick(time);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [time, playing, ready, seek]);

  return { canvas, frame, ready, error, seek };
}
