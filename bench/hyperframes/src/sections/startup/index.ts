import { spec, startup } from "@lumen-demos/bench-workload/sections/startup";
import { escapeHtml } from "../../section.js";
import type { HyperframesSection } from "../../section.js";

export const startupSection: HyperframesSection = {
  css: () =>
    `#title{position:absolute;left:${startup.x}px;top:${startup.y}px;color:${startup.ink};font-family:'${startup.font}';font-size:${startup.size}px;font-weight:${startup.weight};line-height:1.2;}`,
  body: () =>
    `<div id="title" class="clip" data-start="0" data-duration="${spec.seconds}" data-track-index="0">${escapeHtml(startup.text)}</div>`,
  runtime: new URL("./runtime.ts", import.meta.url),
};
