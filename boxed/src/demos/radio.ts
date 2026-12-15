import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { place, zoom } from "../components/layers.js";
import { shotFrame, beat, bg, box, fill, draw, stack } from "./art.js";
import { bands } from "../track.js";

export function radio(start: number) {
  const [bass, mid, treble] = bands(start, shotFrame);
  const spectrum = e.when(
    e.mod(e.instance, 3).eq(0),
    bass,
    e.when(e.mod(e.instance, 3).eq(1), mid, treble),
  );
  const bars = n.instance_2d({
    count: 40,
    drawing: fill(box(-19, -890, 38, 890), "#ed4dab"),
    position: e.vec2(e.instance.mul(48).add(24), 1260),
    scale: e.vec2(
      1,
      spectrum.mul(e.sin(e.instance.mul(1.4).add(beat)).mul(0.32).add(0.78)).add(0.18),
    ),
  });
  const cones = [-1, 1].map((side) =>
    place("media/reel/cone.png", 960 + 505 * side, 786, bass.mul(0.4).add(0.835)),
  );
  const meter = n.instance_2d({
    count: 24,
    drawing: fill(box(-6, -112, 12, 112), "#29e6ff"),
    position: e.vec2(e.instance.mul(17).add(765), 646),
    scale: e.vec2(1, spectrum.clamp(0.06, 1)),
  });
  const radio = stack(place("media/reel/boombox.png", 960, 720), ...cones, draw(meter));
  return stack(
    bg("#2a1059"),
    draw(bars),
    zoom(radio, bass.mul(0.074).add(0.948), {
      translate_y: 22,
      rotate: e.sin(beat.mul(Math.PI)).mul(-5.15),
    }),
  );
}
