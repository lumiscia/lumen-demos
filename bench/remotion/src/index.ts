import { createElement, Fragment } from "react";
import { Composition, registerRoot } from "remotion";
import { sectionIds, sections as specs } from "@lumen-demos/bench-workload";
import { sections } from "./sections/index.js";

registerRoot(() =>
  createElement(
    Fragment,
    null,
    ...sectionIds.map((id) =>
      createElement(Composition, {
        key: id,
        id,
        component: sections[id],
        width: specs[id].width,
        height: specs[id].height,
        fps: specs[id].fps,
        durationInFrames: specs[id].frames,
      }),
    ),
  ),
);
