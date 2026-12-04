export const sectionIds = ["motion", "video", "effects", "type", "scale", "3d", "startup"] as const;
export type SectionId = (typeof sectionIds)[number];

/** A file every tool's prepared project holds at `media/<file>`, copied from `source`. */
export interface MediaAsset {
  readonly file: string;
  /** Path relative to the lumen-demos workspace root. */
  readonly source: string;
}

/** What one section draws, shared by every tool's implementation of it. */
export interface SectionSpec {
  readonly id: SectionId;
  readonly title: string;
  /** What the section exercises, for the report. */
  readonly summary: string;
  readonly width: 1920;
  readonly height: 1080;
  readonly fps: 30;
  readonly seconds: number;
  readonly frames: number;
  readonly media: readonly MediaAsset[];
  /** Frames `pnpm bench stills` renders with every tool and compares. */
  readonly stills: readonly number[];
}

export function defineSection(
  spec: Pick<SectionSpec, "id" | "title" | "summary" | "seconds" | "stills"> & {
    readonly media?: readonly MediaAsset[];
  },
): SectionSpec {
  return {
    width: 1920,
    height: 1080,
    fps: 30,
    frames: Math.round(spec.seconds * 30),
    media: [],
    ...spec,
  };
}
