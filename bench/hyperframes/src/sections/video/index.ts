import { background, overlays, pip, spec } from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import { box, escapeHtml, timed } from "../../html.js";
import type { HyperframesSection } from "../../section.js";

const seconds = (frames: number) => frames / spec.fps;

/** A run as a timed `<video>` clip that fills its parent. */
const run = (id: string, { file, start, frames, from, rate }: Run) =>
  `<video id="${id}" class="clip media" src="media/${file}" muted playsinline data-start="${seconds(start)}" data-duration="${seconds(frames)}" data-media-start="${from}" data-playback-rate="${rate}"></video>`;

const layer = (id: string, content = "", className = "") =>
  timed(id, spec.seconds, { content, className });

export const video: HyperframesSection = {
  css: () => {
    const { scrim, bar, title, disc } = overlays;
    return [
      `#root{background:${scrim.color};}`,
      `.media{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;}`,
      `.fade{position:absolute;inset:0;}`,
      `#pip{${box(pip.x, pip.y, pip.width, pip.height)}border-radius:${pip.radius}px;overflow:hidden;}`,
      `#scrim{${box(scrim.x, scrim.y, scrim.width, scrim.height)}background:${scrim.color};opacity:${scrim.opacity};}`,
      `#bar{${box(bar.x, bar.y, bar.width, bar.height)}background:${bar.color};transform-origin:0 0;}`,
      `#disc{${box(0, disc.y, disc.size, disc.size)}border-radius:50%;background:${disc.color};}`,
      `.title{position:absolute;left:${title.x}px;top:${title.y}px;color:${title.color};font-family:'${title.font}';font-size:${title.size}px;line-height:1.2;white-space:nowrap;}`,
    ].join("\n");
  },
  body: () =>
    [
      ...background.runs.map(
        (entry, index) =>
          `<div id="fade-${index}" class="fade">${run(`run-${index}`, entry)}</div>`,
      ),
      layer("scrim"),
      `<div id="pip">${pip.runs.map((entry, index) => run(`trail-${index}`, entry)).join("")}</div>`,
      layer("bar"),
      layer("disc"),
      ...background.runs.map(({ title }, index) =>
        layer(`title-${index}`, escapeHtml(title), "title"),
      ),
    ].join("\n"),
  runtime: new URL("./runtime.ts", import.meta.url),
};
