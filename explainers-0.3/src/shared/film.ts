import type { Composition, NodeReference } from "@lumiscia/lumen-shared";

/** One film of the reel: it adds its layers to a nested composition and returns their merge. */
export interface Film {
  readonly name: string;
  readonly frames: number;
  readonly build: (composition: Composition) => NodeReference;
}
