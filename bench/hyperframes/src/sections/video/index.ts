import { background, overlays, pip, spec } from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import { escapeHtml } from "../../section.js";
import type { HyperframesSection } from "../../section.js";

const seconds = (frames: number) => frames / spec.fps;

/** A run as a timed `<video>` clip that fills its parent. */
const run = (id: string, { file, start, frames, from, rate }: Run, track: number) =>
  `<video id="${id}" class="clip media" src="media/${file}" muted playsinline data-start="${seconds(start)}" data-duration="${seconds(frames)}" data-media-start="${from}" data-playback-rate="${rate}" data-track-index="${track}"></video>`;

/** A flat layer shown for the whole section. */
const layer = (id: string, track: number, content = "", className = "") =>
  `<div id="${id}" class="clip ${className}" data-start="0" data-duration="${spec.seconds}" data-track-index="${track}">${content}</div>`;

const box = (shape: { x: number; y: number; width: number; height: number }) =>
  `left:${shape.x}px;top:${shape.y}px;width:${shape.width}px;height:${shape.height}px;`;

export const video: HyperframesSection = {
  css: () => {
    const { scrim, bar, title, disc } = overlays;
    return [
      `#root{background:${overlays.scrim.color};}`,
      `.media{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;}`,
      `#serum-fade{position:absolute;inset:0;opacity:0;}`,
      `#pip{position:absolute;${box(pip)}border-radius:${pip.radius}px;overflow:hidden;}`,
      `#scrim{position:absolute;${box(scrim)}background:${scrim.color};opacity:${scrim.opacity};}`,
      `#bar{position:absolute;${box(bar)}background:${bar.color};transform-origin:0 0;}`,
      `#disc{position:absolute;left:${disc.fromX}px;top:${disc.y}px;width:${disc.size}px;height:${disc.size}px;border-radius:50%;background:${disc.color};}`,
      `.title{position:absolute;left:${title.x}px;top:${title.y}px;color:${title.color};font-family:'${title.font}';font-size:${title.size}px;line-height:1.2;white-space:nowrap;}`,
    ].join("\n");
  },
  body: () =>
    [
      run("street", background.street, 0),
      `<div id="serum-fade">${run("serum", background.serum, 1)}</div>`,
      layer("scrim", 2),
      `<div id="pip">${pip.runs.map((entry, index) => run(`trail-${index}`, entry, 3 + index)).join("")}</div>`,
      layer("bar", 5),
      layer("disc", 6),
      ...overlays.titles.map(({ content }, index) =>
        layer(`title-${index}`, 7 + index, escapeHtml(content), "title"),
      ),
    ].join("\n"),
  runtime: new URL("./runtime.ts", import.meta.url),
};
