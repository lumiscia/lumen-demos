import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { sticker } from "../components/print.js";
import { booklet, carton, disc, photograph } from "../components/packaging.js";
import {
  beat,
  decay,
  flash,
  glint,
  backdrop,
  pop,
  screenX,
  screenY,
} from "../components/motion.js";
import { fade, stack, zoom } from "../components/layers.js";
import { monitor } from "./computer.js";
import { boxStart } from "../timing.js";

export function unbox() {
  // The turntable slows for the first spin and accelerates toward the disc.
  const elapsed = beat.sub(boxStart);
  const t = e.when(elapsed.lt(8), elapsed.mul(0.5), elapsed.sub(8).mul(0.75).add(4));
  const b = t.add(4);
  const approach = decay(t, 1.57);
  const open = pop(b.sub(8));
  const x = e.smoothstep(5, 6.24, b).mul(-0.192).sub(open.mul(0.148));
  const y = e.sin(t.mul(2)).mul(0.034).sub(0.014);
  const box = carton({
    x,
    y,
    size: approach.mul(1.24).add(0.692).sub(open.mul(0.119)),
    yaw: approach
      .mul(-5.96)
      .add(0.48)
      .add(e.sin(b.mul(2.7)).mul(0.13)),
    pitch: e.cos(t.mul(1.63)).mul(0.23),
    roll: e.sin(t.mul(1.52)).mul(0.13).sub(0.134),
  });
  const guide = booklet({
    x: x.add(open.mul(0.74)),
    y: y.sub(open.mul(0.08)),
    size: 0.461,
    yaw: -0.38,
    pitch: 0.18,
    roll: open.mul(0.27),
  });
  const packageShot = n.motion_blur({
    source: photograph(box, n.merge_3d({ objects: [guide], visible: b.gt(8) })),
    samples: e.when(b.lt(5), 7, 2),
    shutter: 162,
  });
  const size = pop(b.sub(5.93)).mul(e.smoothstep(7.93, 8.25, b).oneMinus());
  const tilt = e.sin(b.mul(4));
  const offer = sticker(
    "code",
    screenX(0.31),
    screenY(tilt.mul(0.048)),
    e.max(0.001, size),
    tilt.mul(4).sub(10.9),
  );
  const group = stack(backdrop(b), packageShot, fade(offer, e.when(size.gt(0.001), 1, 0)));
  const spin = e.smoothstep(9.92, 12.33, b);
  const center = e.smoothstep(9.9, 11.3, b).oneMinus();
  const cx = open
    .mul(0.15)
    .sub(0.18)
    .add(e.sin(b.mul(3)).mul(0.025))
    .mul(center);
  const cy = open.mul(0.26).sub(0.13).mul(center);
  const through = e.smoothstep(12.12, 14, b);
  const radius = open
    .mul(tilt.mul(0.016).add(0.238))
    .add(spin.mul(0.198))
    .mul(e.pow(Math.E, through.mul(3.08)));
  // The monitor appears through the hub, then fills the frame as the disc passes the lens.
  const tv = zoom(monitor, e.lerp(0.58 / 0.84, 1, e.smoothstep(11.4, 13.46, b)));
  const aperture = n.render_2d({
    drawing: n.fill_2d({
      geometry: n.shape_2d({
        geometry_kind: "ellipse",
        position: e.vec2(radius.mul(-537).add(960), radius.mul(-537).add(720)),
        width: radius.mul(1074),
        height: radius.mul(1074),
      }),
      paint: "#ffffff",
    }),
  });
  // Skip the whole CRT scene until it is visible through the hub.
  const opacity = e.smoothstep(11.42, 12.64, b);
  const reveal = n.switch({
    selected_layer: e.when(opacity.gt(0), 1, 0),
    layers: [group, n.merge({ base: group, overlay: tv, mask: aperture, opacity })],
  });
  const cd = disc({
    x: cx,
    y: cy,
    size: e.max(radius, 0.0001),
    yaw: spin.mul(2 * Math.PI + 0.37).sub(0.37),
    pitch: spin.mul(0.3).sub(0.3),
    roll: open.sub(1).mul(1.72).add(0.32).add(spin.mul(6.04)),
  });
  const turning = n.motion_blur({
    source: photograph(cd),
    samples: e.when(b.gt(9.9), 6, 2),
    shutter: 162,
  });
  const spinShot = glint(
    stack(reveal, turning),
    cx.add(radius.mul(0.67)),
    cy.sub(radius.mul(0.73)),
    0.83,
  );
  const shot = n.switch({ selected_layer: e.when(b.lte(8), 0, 1), layers: [group, spinShot] });
  return flash(flash(shot, boxStart + 8, 0.75), boxStart + 10.67, 0.44);
}
