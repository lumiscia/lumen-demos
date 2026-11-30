import {
  blend,
  blur,
  cards,
  field,
  glow,
  mask,
  spec,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import { registerTimeline } from "../../browser.js";
import { tweenTrack } from "./track.js";

const timeline = window.gsap.timeline({ paused: true });
tweenTrack(timeline, "#field", field.rotation, (rotation) => ({ rotation }));
tweenTrack(timeline, "#glow", glow.x, (x) => ({ x }));
tweenTrack(timeline, "#glow", glow.scale, (scale) => ({ scale }));
cards.items.forEach((card, index) =>
  tweenTrack(timeline, `#card-${index}`, card.y, (y) => ({ y })),
);
tweenTrack(timeline, "#wipe", wipe.radius, (radius) => ({
  clipPath: `circle(${radius}px at ${wipe.centre.x}px ${wipe.centre.y}px)`,
}));
tweenTrack(timeline, "#blur", blur.sigma, (sigma) => ({ filter: `blur(${sigma}px)` }));
tweenTrack(timeline, "#mask", mask.offset, (offset) => ({ backgroundPosition: `${offset}px 0px` }));
tweenTrack(timeline, "#multiply", blend.multiply.x, (x) => ({ x }));
tweenTrack(timeline, "#screen", blend.screen.y, (y) => ({ y }));
registerTimeline(spec.id, timeline);
