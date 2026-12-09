import {
  blend,
  blur,
  cards,
  colors,
  field,
  glow,
  mask,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import type { Stop } from "@lumen-demos/bench-workload/sections/effects";
import type { SectionSource } from "../source.js";
import { disc, num, rect, str, svg, text, track } from "../source.js";

const stops = (entries: readonly Stop[]) =>
  entries
    .map(
      ({ offset, color, alpha }) =>
        `<stop offset="${offset}" stop-color=${str(color)} stop-opacity="${alpha}"/>`,
    )
    .join("");

/**
 * The effects as SVG: gradients, a Gaussian blur filter, drop shadow filters, a circular clip,
 * a text mask over a sliding gradient strip, and multiply and screen blends.
 */
export function effectsSource(): SectionSource {
  const half = field.size / 2;
  const at = (name: string) => `sample(${name}, at)`;
  return {
    items: [
      track("FIELD_ROTATION", field.rotation),
      track("GLOW_X", glow.x),
      track("GLOW_SCALE", glow.scale),
      ...cards.items.map((card, index) => track(`CARD_${index}_Y`, card.y)),
      track("WIPE_RADIUS", wipe.radius),
      track("BLUR_SIGMA", blur.sigma),
      track("MASK_OFFSET", mask.offset),
      track("MULTIPLY_X", blend.multiply.x),
      track("SCREEN_Y", blend.screen.y),
    ].join("\n"),
    frame: `{
            let at = index as f64;
            let rotation = format!("rotate({} 960 540)", ${at("FIELD_ROTATION")});
            let mask_x = ${num(mask.text.x)} + ${at("MASK_OFFSET")};
            ${svg(`
              <defs>
                <linearGradient id="field">${stops(field.stops)}</linearGradient>
                <radialGradient id="glow">${stops(glow.stops)}</radialGradient>
                <linearGradient id="wipe-paint" x2="100%" y2="100%">${stops(wipe.stops)}</linearGradient>
                <linearGradient id="stripe" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1={mask_x} x2={mask_x + ${num(mask.period)}}>${stops(mask.stops)}</linearGradient>
                <filter id="shadow" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="${cards.shadow.sigma}"/>
                  <feOffset dy="${cards.shadow.offsetY}" result="offset"/>
                  <feFlood flood-color=${str(colors.ink)} flood-opacity="${cards.shadow.opacity}"/>
                  <feComposite in2="offset" operator="in"/>
                  <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
                <filter id="blur" x="-50%" y="-100%" width="200%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation={${at("BLUR_SIGMA")}}/></filter>
                <clipPath id="wipe"><circle cx="${wipe.x + wipe.centre.x}" cy="${wipe.y + wipe.centre.y}" r={${at("WIPE_RADIUS")}}/></clipPath>
                <mask id="type" mask-type="alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">${text(mask.text, "#ffffff")}</mask>
              </defs>
              ${rect(0, 0, 1920, 1080, colors.paper)}
              <g transform={rotation}>${rect(960 - half, 540 - half, field.size, field.size, "url(#field)")}</g>
              <circle cx={${at("GLOW_X")}} cy="${glow.y}" r={${num(glow.size / 2)} * ${at("GLOW_SCALE")}} fill="url(#glow)"/>
              ${cards.items
                .map(
                  (
                    { label, x },
                    index,
                  ) => `<g transform={format!("translate(${x} {})", ${at(`CARD_${index}_Y`)})}>
                <g filter="url(#shadow)">${rect(0, 0, cards.width, cards.height, colors.paper, cards.radius)}</g>
                ${text({ ...cards.label, content: label, x: cards.label.inset, y: cards.label.inset }, colors.ink)}
              </g>`,
                )
                .join("\n              ")}
              <g clip-path="url(#wipe)">${rect(wipe.x, wipe.y, wipe.width, wipe.height, "url(#wipe-paint)")}${text(wipe.text, colors.paper)}</g>
              <g filter="url(#blur)">
                ${text(blur.text, colors.ink)}
                ${blur.shapes
                  .map((shape) =>
                    shape.kind === "ellipse"
                      ? disc(num(shape.x), num(shape.y), shape.width, shape.color)
                      : rect(shape.x, shape.y, shape.width, shape.height, shape.color),
                  )
                  .join("")}
              </g>
              <rect x={mask_x} y="${mask.text.y}" width="${mask.period * 2}" height="${mask.text.size * 1.2}" fill="url(#stripe)" mask="url(#type)"/>
              ${rect(blend.square.x, blend.square.y, blend.square.size, blend.square.size, blend.square.color, blend.square.radius)}
              ${disc(num(blend.disc.x), num(blend.disc.y), blend.disc.size, blend.disc.color)}
              ${disc(at("MULTIPLY_X"), num(blend.multiply.y), blend.multiply.size, blend.multiply.color, 'style="mix-blend-mode:multiply"')}
              ${disc(num(blend.screen.x), at("SCREEN_Y"), blend.screen.size, blend.screen.color, 'style="mix-blend-mode:screen"')}
            `)}
        }`,
  };
}
