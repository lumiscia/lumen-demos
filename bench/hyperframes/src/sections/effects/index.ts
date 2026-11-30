import {
  blend,
  blur,
  cards,
  colors,
  cssStops,
  field,
  glow,
  mask,
  rgba,
  spec,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import { escapeHtml } from "../../section.js";
import type { HyperframesSection } from "../../section.js";

const box = (x: number, y: number, width: number, height: number) =>
  `position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px;`;
const type = (font: string, size: number, weight = 400) =>
  `font-family:'${font}';font-size:${size}px;font-weight:${weight};line-height:1.2;white-space:nowrap;`;
const disc = (x: number, y: number, size: number, color: string) =>
  `${box(x, y, size, size)}border-radius:50%;background:${color};`;

/** A layer shown for the whole section. */
const layer = (id: string, track: number, content = "") =>
  `<div id="${id}" class="clip" data-start="0" data-duration="${spec.seconds}" data-track-index="${track}">${content}</div>`;
/** An untimed wrapper, shown throughout, around elements styled as one. */
const group = (id: string, content: string) => `<div id="${id}">${content}</div>`;

export const effects: HyperframesSection = {
  css: () => {
    const { shadow, label } = cards;
    return [
      `#field{${box(spec.width / 2 - field.size / 2, spec.height / 2 - field.size / 2, field.size, field.size)}background:linear-gradient(90deg,${cssStops(field.stops)});}`,
      `#glow{${box(-glow.size / 2, glow.y - glow.size / 2, glow.size, glow.size)}background:radial-gradient(circle closest-side,${cssStops(glow.stops)});}`,
      ...cards.items.map(
        (card, index) =>
          `#card-${index}{${box(card.x, 0, cards.width, cards.height)}border-radius:${cards.radius}px;background:${colors.paper};box-shadow:0 ${shadow.offsetY}px ${shadow.sigma * 2}px ${rgba(colors.ink, shadow.opacity)};}`,
      ),
      `.label{position:absolute;left:${label.inset}px;top:${label.inset}px;color:${colors.ink};${type(label.font, label.size, label.weight)}}`,
      `#wipe{${box(wipe.x, wipe.y, wipe.width, wipe.height)}background:linear-gradient(to bottom right,${cssStops(wipe.stops)});clip-path:circle(0px at ${wipe.centre.x}px ${wipe.centre.y}px);}`,
      `#wipe-text{position:absolute;left:${wipe.text.x - wipe.x}px;top:${wipe.text.y - wipe.y}px;color:${colors.paper};${type(wipe.text.font, wipe.text.size)}}`,
      `#blur{position:absolute;inset:0;}`,
      `#blur-text{position:absolute;left:${blur.text.x}px;top:${blur.text.y}px;color:${colors.ink};${type(blur.text.font, blur.text.size, blur.text.weight)}}`,
      ...blur.shapes.map(
        (shape, index) =>
          `#blur-shape-${index}{${box(shape.x, shape.y, shape.width, shape.height)}border-radius:${shape.kind === "ellipse" ? "50%" : "0"};background:${shape.color};}`,
      ),
      `#mask{position:absolute;left:${mask.text.x}px;top:${mask.text.y}px;${type(mask.text.font, mask.text.size, mask.text.weight)}color:transparent;background-image:linear-gradient(90deg,${cssStops(mask.stops)});background-size:${mask.period}px 100%;background-repeat:repeat-x;-webkit-background-clip:text;background-clip:text;}`,
      `#square{${box(blend.square.x, blend.square.y, blend.square.size, blend.square.size)}border-radius:${blend.square.radius}px;background:${blend.square.color};}`,
      `#disc{${disc(blend.disc.x, blend.disc.y, blend.disc.size, blend.disc.color)}}`,
      `#multiply{${disc(0, blend.multiply.y, blend.multiply.size, blend.multiply.color)}mix-blend-mode:multiply;}`,
      `#screen{${disc(blend.screen.x, 0, blend.screen.size, blend.screen.color)}mix-blend-mode:screen;}`,
    ].join("\n");
  },
  body: () =>
    [
      layer("field", 0),
      layer("glow", 1),
      ...cards.items.map((card, index) =>
        group(`card-${index}`, `<div class="label">${escapeHtml(card.label)}</div>`),
      ),
      group("wipe", `<div id="wipe-text">${escapeHtml(wipe.text.content)}</div>`),
      group(
        "blur",
        [
          `<div id="blur-text">${escapeHtml(blur.text.content)}</div>`,
          ...blur.shapes.map((_, index) => `<div id="blur-shape-${index}"></div>`),
        ].join(""),
      ),
      layer("mask", 7, escapeHtml(mask.text.content)),
      layer("square", 8),
      layer("disc", 9),
      layer("multiply", 10),
      layer("screen", 11),
    ].join("\n"),
  runtime: new URL("./runtime.ts", import.meta.url),
};
