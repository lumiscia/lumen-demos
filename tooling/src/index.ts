import type { Composition, LumenComposition } from "@lumiscia/lumen-shared";

/** A font file the composition sets type in, matched by the family name inside the file. */
export interface DemoFont {
  readonly family: string;
  readonly url: URL;
}

/** The default export of a composition package, read by `lumen-demo` and the WASM gallery. */
export interface Demo {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly fonts: readonly DemoFont[];
  readonly create: () => Composition;
}

export interface Timeline {
  readonly fps: number;
  readonly frames: number;
  readonly width: number;
  readonly height: number;
}

/** Frame rate, length and size, read from composition JSON so they are never declared twice. */
export function timeline(json: LumenComposition): Timeline {
  return {
    fps: json.timeline.fps ?? 30,
    frames: json.timeline.duration_frames,
    width: json.render_settings?.width ?? 1920,
    height: json.render_settings?.height ?? 1080,
  };
}
