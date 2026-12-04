/** One section's HyperFrames composition: markup inside the root and a bundled browser runtime. */
export interface HyperframesSection {
  /** Markup inside the composition root, which is sized to the section and clips overflow. */
  readonly body: () => string;
  /** Extra CSS for the document. */
  readonly css?: () => string;
  /**
   * Browser entry, bundled with esbuild into `runtime.js` after `vendor/gsap.min.js` loads. It
   * registers a paused timeline as `window.__timelines[<section id>]`.
   */
  readonly runtime: URL;
}

export const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
