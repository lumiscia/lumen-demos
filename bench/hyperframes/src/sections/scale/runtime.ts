import { compile, motion, palette, shapes, spec } from "@lumen-demos/bench-workload/sections/scale";
import type { Channel } from "@lumen-demos/bench-workload/sections/scale";
import { registerClock } from "../../browser.js";

const channel = Object.fromEntries(
  Object.entries(motion).map(([name, term]) => [name, compile(term)]),
) as Record<Channel, ReturnType<typeof compile>>;
const elements = [...document.querySelectorAll<HTMLElement>("#scale-scene .shape")];
if (elements.length !== shapes.length) throw new Error("Missing benchmark shapes");
const bindings = shapes.map((shape) => ({ ...shape.data, time: 0 }));

registerClock(spec.id, spec.seconds, (seconds) => {
  elements.forEach((element, index) => {
    const shape = bindings[index]!;
    shape.time = seconds;
    element.style.transform = `translate(${channel.x(shape)}px,${channel.y(shape)}px) rotate(${channel.rotation(shape)}deg) scale(${channel.scaleX(shape)},${channel.scaleY(shape)})`;
    element.style.opacity = String(channel.opacity(shape));
    element.style.backgroundColor = palette[channel.colorIndex(shape)]!;
  });
});
