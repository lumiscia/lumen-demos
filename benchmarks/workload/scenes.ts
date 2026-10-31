import { at, label, outCubic, progress, visibility } from "./camera.js";
import { add, cube, mul } from "./scalar.js";
import { card } from "./components.js";
import { colors } from "./constants.js";
import type { Layer } from "./types.js";

const shots = [
  {
    first: "Make",
    second: "your move.",
    color: colors.orange,
    words: ["Intention", "Rhythm", "Momentum"],
  },
  {
    first: "Open",
    second: "possibilities.",
    color: colors.blue,
    words: ["Discover", "Unfold", "Explore"],
  },
  {
    first: "Form",
    second: "in motion.",
    color: colors.orange,
    words: ["Balance", "Contrast", "Perspective"],
  },
  {
    first: "Ideas",
    second: "take shape.",
    color: colors.blue,
    words: ["Observe", "Develop", "Create"],
  },
] as const;

export function scenes(): Layer[] {
  return shots.flatMap((shot, index): Layer[] => {
    const prefix = `shot-${index}`;
    const gate = visibility(index);
    const layers: Layer[] = [];
    // Staggered strips open the field, and close it with an accelerating wipe.
    for (let strip = 0; strip < 6; strip++) {
      const unfold = outCubic(progress(index, strip * 0.045, 0.45));
      const close = cube(progress(index, 2.5 + strip * 0.035, 0.3));
      layers.push({
        id: `${prefix}-panel-${strip}`,
        kind: "rectangle",
        width: 820,
        height: 180,
        color: shot.color,
        ...at(add(1920, mul(-820, unfold), mul(-2000, close)), strip * 180),
        scaleX: unfold,
        opacity: gate,
      });
    }
    layers.push(
      {
        id: `${prefix}-opening`,
        kind: "rectangle",
        width: 30,
        height: 560,
        color: colors.ink,
        ...at(1260, 230),
        scaleY: outCubic(progress(index, 0.12, 0.4)),
        opacity: gate,
      },
      {
        id: `${prefix}-first`,
        kind: "text",
        content: shot.first,
        font: "Instrument Serif",
        size: 258,
        weight: 400,
        color: colors.ink,
        ...label(index, 105, 170),
      },
      {
        id: `${prefix}-second`,
        kind: "text",
        content: shot.second,
        font: "Geist",
        size: 108,
        weight: 600,
        color: colors.ink,
        ...label(index, 110, 465, 0.58),
      },
      {
        id: `${prefix}-edition`,
        kind: "text",
        content: `STUDIES IN MOTION / 0${index + 1}`,
        font: "Geist Mono",
        size: 24,
        weight: 400,
        color: colors.ink,
        ...label(index, 118, 680, 0.66),
      },
    );
    shot.words.forEach((word, slot) => {
      layers.push(
        ...card(
          index,
          slot,
          `${prefix}-card-${slot}`,
          1130 + slot * 185,
          140 + slot * 285,
          word,
          slot === 1 ? colors.ink : colors.paper,
        ),
      );
    });
    return layers;
  });
}
