import { Composition, frame, nodes as n, tween, when } from "@lumiscia/lumen-shared";
import { smear } from "./components/blur.js";
import { camera, travel } from "./components/camera.js";
import { finish } from "./components/finish.js";
import { wipe } from "./components/wipe.js";
import { ROWS } from "./data.js";
import { chart } from "./lib/chart.js";
import { plan } from "./shots/camera.js";
import { lead } from "./shots/lead.js";
import { race } from "./shots/race.js";
import { BAR, CHERRY, FPS, FRAMES, H, MINT, W } from "./theme.js";
import { SWEEP, SWEEP_EASE, WIPE, crop } from "./timing.js";

/** How much of the camera's travel in a frame the sweep smears. */
const SHUTTER = 0.9;

export function createFilm(): Composition {
  const layout = chart(ROWS);
  const path = plan(layout);
  const now = camera(path);
  const before = camera(path, 1);
  const side = crop();
  const setting = { chart: layout, camera: now, side };
  const mint = race({ ...setting, palette: MINT });
  const cherry = lead({ ...setting, palette: CHERRY });
  const reach = layout.leader.length;
  const edge = tween(reach + 900, -600, WIPE.start, WIPE.frames, SWEEP_EASE);
  const crossing = wipe(mint, cherry, { camera: now, x: edge, y: layout.middle, under: MINT });
  const stage = when(frame.lt(WIPE.start), 0, when(frame.lt(WIPE.start + WIPE.frames), 1, 2));
  const picture = n.switch({ selected_layer: stage, layers: [mint, crossing, cherry] });
  const swept = smear(picture, travel(now, before).mul(SHUTTER), now.rotate, SWEEP);
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Chart story",
      description:
        "Render speed of three video tools as a bar chart of creased paper, ending on the leader.",
    },
  }).addOutput(finish(swept, side, BAR));
}
