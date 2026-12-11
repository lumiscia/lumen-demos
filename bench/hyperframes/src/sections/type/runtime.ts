import {
  compile,
  counter,
  headline,
  scroll,
  spec,
} from "@lumen-demos/bench-workload/sections/type";
import { byId, registerClock } from "../../browser.js";

const columns = byId("type-columns");
const count = byId("type-counter");
const glyphs = [...byId("type-headline").querySelectorAll<HTMLElement>(".glyph")];
const scrollAt = compile(scroll);
const offsetY = compile(headline.offsetY);
const rotation = compile(headline.rotation);
const opacity = compile(headline.opacity);

registerClock(spec.id, spec.seconds, (seconds) => {
  columns.style.transform = `translateY(${scrollAt({ time: seconds })}px)`;
  count.textContent = counter.text(Math.round(seconds * spec.fps));
  glyphs.forEach((glyph, index) => {
    const bindings = { time: seconds, glyph: index };
    glyph.style.transform = `translateY(${offsetY(bindings)}px) rotate(${rotation(bindings)}deg)`;
    glyph.style.opacity = String(opacity(bindings));
  });
});
