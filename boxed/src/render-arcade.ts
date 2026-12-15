import { render } from "@lumiscia/lumen-cli";
import { composition, nodes as n } from "@lumiscia/lumen-shared";
import { arcade, arcadeTimeline } from "./shots/arcade.js";

const preview = composition({
  compositions: [arcade],
  timeline: arcadeTimeline,
  render_settings: { width: 1280, height: 960 },
  root: n.transform({
    source: arcade.clip(),
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    translate_x: -32,
    translate_y: -32,
    scale_x: 4,
    scale_y: 4,
    sampling: "nearest",
  }),
});

await render(preview, {
  fontDir: "../fonts",
  output: "output/arcade.mp4",
  encoder: "libx264",
  crf: 11,
});
