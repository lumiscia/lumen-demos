import {
  compile,
  counter,
  headline,
  scroll,
  spec,
} from "@lumen-demos/bench-workload/sections/type";
import { registerTimeline } from "../../browser.js";

const element = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing type element: ${id}`);
  return found;
};
const columns = element("type-columns");
const count = element("type-counter");
const glyphs = [...element("type-headline").querySelectorAll<HTMLElement>(".glyph")];
const scrollAt = compile(scroll);
const offsetY = compile(headline.offsetY);
const rotation = compile(headline.rotation);
const opacity = compile(headline.opacity);

function paint(seconds: number): void {
  columns.style.transform = `translateY(${scrollAt({ time: seconds })}px)`;
  count.textContent = counter.text(Math.round(seconds * spec.fps));
  glyphs.forEach((glyph, index) => {
    const bindings = { time: seconds, glyph: index };
    glyph.style.transform = `translateY(${offsetY(bindings)}px) rotate(${rotation(bindings)}deg)`;
    glyph.style.opacity = String(opacity(bindings));
  });
}
// GSAP writes the setter during seeks even when timeline callbacks are suppressed.
let currentSeconds = 0;
const clock = {
  get seconds() {
    return currentSeconds;
  },
  set seconds(seconds: number) {
    currentSeconds = seconds;
    paint(seconds);
  },
};
const timeline = window.gsap.timeline({ paused: true });
timeline.fromTo(
  clock,
  { seconds: 0 },
  { seconds: spec.seconds, duration: spec.seconds, ease: "none", immediateRender: true },
  0,
);
registerTimeline(spec.id, timeline);
paint(0);
