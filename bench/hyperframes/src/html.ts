export const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/** Absolute placement in pixels. */
export const box = (x: number, y: number, width: number, height: number): string =>
  `position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px;`;

const unitless = new Set(["opacity", "fontWeight", "lineHeight"]);

/** CSS declarations from camelCase properties; numbers are pixels except the unitless ones. */
export const declarations = (properties: Readonly<Record<string, string | number>>): string =>
  Object.entries(properties)
    .map(
      ([name, value]) =>
        `${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${typeof value === "number" && !unitless.has(name) ? `${value}px` : value}`,
    )
    .join(";");

/** A div HyperFrames shows from 0 for `seconds`. */
export const timed = (
  id: string,
  seconds: number,
  { content = "", className = "", style = "" } = {},
): string =>
  `<div id="${id}" class="clip ${className}" data-start="0" data-duration="${seconds}"${style && ` style="${escapeHtml(style)}"`}>${content}</div>`;
