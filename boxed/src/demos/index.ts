import { expressions as e, nodes as n, type HexColor } from "@lumiscia/lumen-shared";
import { framesPerBeat, reelStart, shotBeats, shots, startBeat, type Shot } from "../timing.js";
import { add } from "../components/layers.js";
import { flash } from "../components/motion.js";
import { flight } from "./flight.js";
import { kinetic } from "./kinetic.js";
import { radio } from "./radio.js";
import { station, tuner } from "./station.js";
import { vinyl, repeaters } from "./vinyl.js";
import { paths, springs } from "./characters.js";
import { cutout, lyrics, garden } from "./posters.js";
import { beat, bg, lettering, shotFrame, ink, stack, type Raster } from "./art.js";

const shotFrames = shotBeats * framesPerBeat;
const first = reelStart * framesPerBeat;

// Shrink the full-frame panels into a 3×3 grid over the first 18 frames.
function wall(panels: Raster[]) {
  const pull = e.in_out_cubic(shotFrame.div(18).clamp(0, 1));
  const size = pull.mul(-0.677).add(1);
  return stack(
    bg(ink),
    ...panels.map((source, i) =>
      n.transform({
        source,
        translate_x: size.mul(((i % 3) - 1) * 1972),
        translate_y: size.mul((Math.floor(i / 3) - 1) * 1480),
        scale_x: size,
        scale_y: size,
      }),
    ),
  );
}

export function demos(): Raster {
  const sky = flight();
  const id = station(),
    dial = tuner(),
    record = vinyl(),
    spiral = repeaters(),
    tape = springs(),
    comet = paths(),
    speakers = radio(startBeat("AUDIO SYNC")),
    comic = kinetic(),
    words = lyrics(),
    flowers = garden();
  const layers: Record<Shot, Raster> = {
    "GLYPH ANIMATION": id,
    EXPRESSIONS: dial,
    "CURVED TEXT": record,
    "2D INSTANCING": spiral,
    SPRINGS: tape,
    "MOTION PATHS": comet,
    "TEXT MASKS": cutout(sky),
    "3D SCENES": sky,
    "AUDIO SYNC": speakers,
    "TYPE EFFECTS": comic,
    "RICH TEXT": words,
    "VECTOR ART": flowers,
    COMPOSITING: wall([record, comet, tape, dial, flowers, id, spiral, speakers, comic]),
  };
  const index = e.floor(e.frame.sub(first).div(shotFrames)).clamp(0, shots.length - 1);
  const reel = n.switch({ selected_layer: index, layers: shots.map((shot) => layers[shot]) });
  const name = e.keyframes(
    index,
    "hold",
    shots.map((label, i) => e.key(i, label)),
  );
  const label = (color: HexColor) => lettering(name, 960, 1287, 88, color, { letter_spacing: -2 });
  const border = n.erode_dilate({ source: label("#010621"), radius: 6 });
  const titled = stack(
    reel,
    n.shadow({ source: border, offset_x: 5, offset_y: 7, radius: 1, opacity: 1, color: "#010621" }),
    label("#ffffff"),
  );
  const glass = n.lens_distortion({ source: titled, k1: 0.045, fit: "fill" });
  const sweep = n.background({
    paint: {
      type: "linear",
      start: [0.5, 0],
      end: [0.5, 1],
      stops: [
        [0, "#54caff00"],
        [0.45, "#54caff00"],
        [0.5, "#54caff34"],
        [0.55, "#54caff00"],
        [1, "#54caff00"],
      ],
    },
  });
  const scan = n.transform({
    source: sweep,
    translate_y: beat.mul(3168).sub(864),
  });
  return flash(add(glass, scan), reelStart, 0.67);
}
