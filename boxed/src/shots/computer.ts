import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { desktopSky } from "../components/clouds.js";
import { installer } from "../components/setup.js";
import { editor } from "../components/editor.js";
import { arcade } from "./arcade.js";
import { arcadeStart, editorStart, framesPerBeat, reelStart, setupStart } from "../timing.js";
import { bg, fade, place, stack, zoom } from "../components/layers.js";
import { beat, flash } from "../components/motion.js";

const start = arcadeStart * framesPerBeat;
const power = beat.sub(setupStart);
const screenY = 663;
const nativeScale = 0.84;

function television() {
  const clouds = desktopSky(power);
  const bezel = place("media/crt/monitor.png", 960, 720, nativeScale * 0.96);
  const game = n.transform({
    source: arcade.clip({ start_frame: start }),
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    scale_x: 2.54,
    scale_y: 2.48,
    translate_x: 533,
    translate_y: 346,
    sampling: "nearest",
  });
  const wake = e.smoothstep(-0.32, 0.34, power);
  const desktop = zoom(installer(power, screenY), 1, {
    scale_y: wake.mul(0.99).add(0.01),
    custom_pivot: true,
    pivot_x: 960,
    pivot_y: screenY,
  });
  const content = n.switch({
    selected_layer: e.when(beat.lt(editorStart), 0, e.when(beat.lt(arcadeStart), 1, 2)),
    layers: [stack(bg("#050b20"), fade(desktop, wake)), editor(), game],
  });
  const glass = place("media/crt/glass.png", 960, screenY, 0.6804);
  // A screen-sized crop keeps the desktop from spilling out past the bezel.
  const display = n.crop({
    source: n.lens_distortion({ source: content, center: [960, screenY], k1: 0.2, fit: "none" }),
    x: 547,
    y: 353,
    width: 826,
    height: 620,
  });
  const led = n.render_2d({
    drawing: n.fill_2d({
      geometry: n.shape_2d({
        geometry_kind: "ellipse",
        position: [1210, 1028],
        width: 24,
        height: 24,
      }),
      paint: "#56ff92",
    }),
  });
  return stack(clouds, display, glass, bezel, fade(led, e.smoothstep(-0.4, 0, power)));
}

export const monitor = television();

export function computer() {
  const push = e
    .min(power, 4)
    .mul(0.043)
    .add(0.84)
    .add(e.smoothstep(2.18, 4.9, power).mul(1.095));
  const shot = zoom(monitor, push.div(nativeScale), {
    translate_y: e
      .smoothstep(0, 4, power)
      .mul(0.047 * 1440)
      .mul(push),
    motion_blur: 130,
  });
  return flash(flash(shot, arcadeStart, 0.5), reelStart);
}
