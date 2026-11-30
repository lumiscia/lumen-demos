import type { LumenComposition } from "@lumiscia/lumen-shared";

/** A font file the composition sets type in, matched by the family name inside the file. */
export interface DemoFont {
  readonly family: string;
  readonly url: URL;
}

/**
 * The default export of a composition package, read by `lumen-demo`.
 * `Json` is the package's own `LumenComposition` when it builds on a different Lumen than tooling.
 */
export interface Demo<Json = LumenComposition> {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly fonts: readonly DemoFont[];
  readonly create: () => { toJSON(): Json };
}
