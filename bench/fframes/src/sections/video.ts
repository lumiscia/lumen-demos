import {
  background,
  colors,
  overlays,
  pip,
  spec,
} from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import { disc, num, rect, str, svg, text } from "../source.js";

export function videoSource(): string {
  const clip = ({ file, start, frames, from, rate }: Run) =>
    `clip(&frame, ctx, ${str(file)}, ${start}..${start + frames}, ${num(from)}, ${num(rate)})`;
  const { street, serum, crossfade } = background;
  const { scrim, bar, title, titles, disc: marker } = overlays;
  const { enter, x, y, width, height, radius } = pip;
  return `{
    let fade = progress(index, ${crossfade.start}, ${crossfade.frames});
    let street = ${clip(street)}.map(|image| svgr!(<image href={image.href()} width="1920" height="1080" preserveAspectRatio="xMidYMid slice"/>));
    let serum = ${clip(serum)}.map(|image| svgr!(<g opacity={fade}><image href={image.href()} width="1920" height="1080" preserveAspectRatio="xMidYMid slice"/></g>));
    let x = ${num(enter.fromX)} + ${num(x - enter.fromX)} * out_cubic(progress(index, ${enter.start}, ${enter.frames}));
    let panel = (${pip.runs.map(clip).join(".or_else(|| ") + ")".repeat(pip.runs.length - 1)}).map(|image| svgr!(
      <g clip-path="url(#panel)">
        <image href={image.href()} x={x} y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>
      </g>
    ));
    let bar_width = ${num(bar.width)} * out_cubic(progress(index, ${bar.start}, ${bar.frames}));
    let marker_x = ${num(marker.fromX)} + ${num(marker.toX - marker.fromX)} * index as f64 / ${num(spec.frames)};
    ${svg(`
      <defs><clipPath id="panel"><rect x={x} y="${y}" width="${width}" height="${height}" rx="${radius}"/></clipPath></defs>
      ${rect(0, 0, 1920, 1080, colors.ink)}
      {street}{serum}
      <g opacity="${scrim.opacity}">${rect(scrim.x, scrim.y, scrim.width, scrim.height, scrim.color)}</g>
      {panel}
      <rect x="${bar.x}" y="${bar.y}" width={bar_width} height="${bar.height}" fill=${str(bar.color)}/>
      ${disc("marker_x", num(marker.y), marker.size, marker.color)}
      ${titles.map(({ content, fadeIn }) => `<g opacity={${fadeIn ? "fade" : "1.0 - fade"}}>${text({ ...title, content }, title.color)}</g>`).join("")}
    `)}
  }`;
}
