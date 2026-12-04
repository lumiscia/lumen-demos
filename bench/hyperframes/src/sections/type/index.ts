import {
  band,
  colors,
  columns,
  counter,
  headline,
  spec,
  subtitle,
  textCss,
} from "@lumen-demos/bench-workload/sections/type";
import type { TextBlock } from "@lumen-demos/bench-workload/sections/type";
import { escapeHtml } from "../../section.js";
import type { HyperframesSection } from "../../section.js";

const declarations = (properties: Readonly<Record<string, string | number>>) =>
  Object.entries(properties)
    .map(([name, value]) => `${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${value}`)
    .join(";");

/** A block whose paragraphs the browser wraps at the block's width. */
function block(text: TextBlock): string {
  const layout = text.width === undefined ? "white-space:pre" : `width:${text.width}px`;
  const last = text.paragraphs.length - 1;
  const paragraphs = text.paragraphs
    .map(
      (paragraph, index) =>
        `<p style="margin:0 0 ${index < last ? text.paragraphSpacing : 0}px">${escapeHtml(paragraph)}</p>`,
    )
    .join("");
  return `<div style="position:absolute;left:${text.x}px;top:${text.y}px;${layout};${escapeHtml(declarations(textCss(text.style)))}">${paragraphs}</div>`;
}

const glyphs = [...headline.text]
  .map((character) => `<span class="glyph">${escapeHtml(character)}</span>`)
  .join("");

export const type: HyperframesSection = {
  css: () =>
    [
      `#type-scene{position:absolute;inset:0;}`,
      `#type-columns{position:absolute;inset:0;}`,
      `#type-band{position:absolute;left:0;top:0;width:${spec.width}px;height:${band.height}px;background:${colors.paper};}`,
      `#type-rule{position:absolute;left:${band.rule.x}px;top:${band.rule.y}px;width:${band.rule.width}px;height:${band.rule.height}px;background:${colors.ink};}`,
      `#type-counter{position:absolute;right:${spec.width - counter.right}px;top:${counter.y}px;white-space:pre;${declarations(textCss(counter.style))}}`,
      `#type-headline{position:absolute;left:${headline.x}px;top:${headline.y}px;white-space:pre;font-kerning:none;font-variant-ligatures:none;${declarations(textCss(headline.style))}}`,
      `#type-headline .glyph{display:inline-block;}`,
    ].join("\n"),
  body: () =>
    `<div id="type-scene" class="clip" data-start="0" data-duration="${spec.seconds}" data-track-index="0">` +
    `<div id="type-columns">${columns.map(block).join("")}</div>` +
    `<div id="type-band"></div><div id="type-rule"></div>${block(subtitle)}` +
    `<div id="type-counter">${counter.text(0)}</div>` +
    `<div id="type-headline">${glyphs}</div></div>`,
  runtime: new URL("./runtime.ts", import.meta.url),
};
