import { useEffect, useState, type ReactNode } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { loadFonts } from "./fonts.js";

// Every PNG the film draws, from the Lumen package's media/ folder.
export const images = {
  back: "media/packaging/back.png",
  cover: "media/packaging/cover.png",
  disc: "media/packaging/disc.png",
  guide: "media/packaging/guide.png",
  silver: "media/packaging/silver.png",
  spine: "media/packaging/spine.png",
  top: "media/packaging/top.png",
  glass: "media/crt/glass.png",
  monitor: "media/crt/monitor.png",
  boombox: "media/reel/boombox.png",
  cone: "media/reel/cone.png",
  dolphin: "media/arcade/dolphin.png",
  ring: "media/arcade/ring.png",
  spark: "media/arcade/spark.png",
} as const;
export type ImageName = keyof typeof images;
export const soundtrack = "media/soundtrack.wav";
export const click = "media/click.wav";

const loaded = new Map<ImageName, HTMLImageElement>();
let pcm: Int16Array | undefined;

export const src = (name: ImageName) => staticFile(images[name]);

/** A loaded image. Only valid inside `AssetGate`. */
export function image(name: ImageName): HTMLImageElement {
  const element = loaded.get(name);
  if (!element) throw new Error(`${name} is not loaded`);
  return element;
}

/** The soundtrack's interleaved 16-bit stereo samples. Only valid inside `AssetGate`. */
export function soundtrackSamples(): Int16Array {
  if (!pcm) throw new Error("the soundtrack is not loaded");
  return pcm;
}

async function loadAll() {
  await Promise.all([
    loadFonts(),
    ...(Object.keys(images) as ImageName[]).map(async (name) => {
      const element = new Image();
      element.src = src(name);
      await element.decode();
      loaded.set(name, element);
    }),
    (async () => {
      const buffer = await (await fetch(staticFile(soundtrack))).arrayBuffer();
      const header = new DataView(buffer, 0, 44);
      if (header.getUint32(24, true) !== 48000 || header.getUint16(22, true) !== 2) {
        throw new Error(`${soundtrack} must be 48 kHz stereo PCM16`);
      }
      pcm = new Int16Array(buffer, 44, (buffer.byteLength - 44) >> 1);
    })(),
  ]);
}
let loading: Promise<void> | undefined;

/** Holds the render until fonts, images and the soundtrack's samples are ready. */
export function AssetGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Load fonts, images and the soundtrack"));
  useEffect(() => {
    (loading ??= loadAll())
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((error: unknown) => cancelRender(error));
  }, [handle]);
  return ready ? children : null;
}
