import { colors } from "../../palette.js";
import { defineSection } from "../../section.js";

export const spec = defineSection({
  id: "startup",
  title: "Startup",
  summary:
    "One second of a paper background and one line of type, so fixed launch, load and encoder setup cost dominates.",
  seconds: 1,
  stills: [0, 29],
});

export const startup = {
  background: colors.paper,
  ink: colors.ink,
  text: "Startup",
  font: "Geist",
  size: 120,
  weight: 600,
  x: 110,
  y: 440,
} as const;
