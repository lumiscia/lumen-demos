import {
  blend,
  blur,
  cards,
  colors,
  field,
  glow,
  mask,
  segments,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import type { Stop, Track } from "@lumen-demos/bench-workload/sections/effects";
import { disc, num, rect, str, svg, text } from "../source.js";

function track(keys: Track): string {
  return segments(keys).reduce((animation, { from, to, ease }) => {
    const p = `progress(index, ${from.frame}, ${to.frame - from.frame})`;
    const progress = { linear: p, inOutSine: `sine(${p})`, outCubic: `out_cubic(${p})` }[ease];
    return `${animation} + (${num(to.value - from.value)}) * ${progress}`;
  }, num(keys[0].value));
}

const stops = (entries: readonly Stop[]) =>
  entries
    .map(
      ({ offset, color, alpha }) =>
        `<stop offset="${offset}" stop-color=${str(color)} stop-opacity="${alpha}"/>`,
    )
    .join("");

export function effectsSource(): string {
  const half = field.size / 2;
  return `{
    let rotation = format!("rotate({} 960 540)", ${track(field.rotation)});
    let glow_x = ${track(glow.x)};
    let glow_radius = ${num(glow.size / 2)} * (${track(glow.scale)});
    let mask_x = ${num(mask.text.x)} + ${track(mask.offset)};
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
        <filter id="blur" x="-50%" y="-100%" width="200%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation={${track(blur.sigma)}}/></filter>
        <clipPath id="wipe"><circle cx="${wipe.x + wipe.centre.x}" cy="${wipe.y + wipe.centre.y}" r={${track(wipe.radius)}}/></clipPath>
      </defs>
      ${rect(0, 0, 1920, 1080, colors.paper)}
      <g transform={rotation}>${rect(960 - half, 540 - half, field.size, field.size, "url(#field)")}</g>
      <circle cx={glow_x} cy="${glow.y}" r={glow_radius} fill="url(#glow)"/>
      ${cards.items
        .map(
          ({ label, x, y }) => `<g transform={format!("translate(${x} {})", ${track(y)})}>
        <g filter="url(#shadow)">${rect(0, 0, cards.width, cards.height, colors.paper, cards.radius)}</g>
        ${text({ ...cards.label, content: label, x: cards.label.inset, y: cards.label.inset }, colors.ink)}
      </g>`,
        )
        .join("")}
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
      ${text(mask.text, "url(#stripe)")}
      ${rect(blend.square.x, blend.square.y, blend.square.size, blend.square.size, blend.square.color, blend.square.radius)}
      ${disc(num(blend.disc.x), num(blend.disc.y), blend.disc.size, blend.disc.color)}
      ${disc(`(${track(blend.multiply.x)})`, num(blend.multiply.y), blend.multiply.size, blend.multiply.color, 'style="mix-blend-mode:multiply"')}
      ${disc(num(blend.screen.x), `(${track(blend.screen.y)})`, blend.screen.size, blend.screen.color, 'style="mix-blend-mode:screen"')}
    `)}
  }`;
}
