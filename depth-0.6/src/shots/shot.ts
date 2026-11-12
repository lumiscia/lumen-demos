import type { NodeValue } from "@lumiscia/lumen-shared";

/** One shot of the edit: its length in beats, and the picture it plays, timed from its start. */
export interface Shot {
  readonly name: string;
  readonly beats: number;
  readonly build: () => NodeValue<"raster">;
}
