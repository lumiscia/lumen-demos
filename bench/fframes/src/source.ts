import type { FontFamily } from "@lumen-demos/bench-workload";
import type { Track } from "@lumen-demos/bench-workload/sections/effects";

/** The Rust one section contributes to the generated `sections.rs`. */
export interface SectionSource {
  /** Module-level items, such as the constants the section reads. */
  readonly items?: string;
  /** Initialisers of the `Workload` fields the section builds before its first frame. */
  readonly state?: { readonly three?: string; readonly text?: string };
  /** A block evaluating to the frame's `Svgr`, reading `frame`, `ctx`, `index` and `time`. */
  readonly frame: string;
}

export type Expression =
  | number
  | { readonly name: string }
  | { readonly op: string; readonly args: readonly Expression[] };

export const str = (value: string) => JSON.stringify(value);
export const num = (value: number) => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** Rust for a workload expression. `intern` may bind a subexpression to a name and return it. */
export function rust(
  term: Expression,
  binding = (name: string) => name,
  intern = (expression: string) => expression,
): string {
  if (typeof term === "number") return `${num(term)}_f64`;
  if ("name" in term) return binding(term.name);
  const args = term.args.map((arg) => rust(arg, binding, intern));
  switch (term.op) {
    case "time":
      return binding("time");
    case "add":
    case "mul":
    case "div":
      return intern(`(${args.join({ add: " + ", mul: " * ", div: " / " }[term.op])})`);
    case "sin":
    case "cos":
    case "floor":
      return intern(`(${args[0]}).${term.op}()`);
    case "min":
    case "max":
      return intern(args.reduce((left, right) => `(${left}).${term.op}(${right})`));
    default:
      throw new Error(`Unsupported expression ${term.op}`);
  }
}

const eases = { linear: "Linear", inOutSine: "InOutSine", outCubic: "OutCubic" } as const;

/** A track as a `&[Key]` constant, for `sample(NAME, frame)`. */
export const track = (name: string, keys: Track) =>
  `const ${name}: &[Key] = &[\n${keys
    .map(
      ({ frame, value, ease = "linear" }) =>
        `    Key { frame: ${num(frame)}, value: ${num(value)}, ease: Ease::${eases[ease]} },`,
    )
    .join("\n")}\n];`;

export const svg = (body: string) => `svgr!(<svg width="1920" height="1080">${body}</svg>)`;
export const transform = (values: readonly string[]) => `pose(${values.join(", ")})`;

/** OS/2 typographic ascender and descender of the staged faces in em; each sets USE_TYPO_METRICS. */
const metrics: Record<FontFamily, readonly [number, number]> = {
  Geist: [1.005, 0.295],
  "Geist Mono": [1.005, 0.295],
  "Instrument Serif": [0.99, 0.31],
};

/**
 * The first baseline below the top of a line box. Lumen and CSS centre the face's ascent and
 * descent in the line height, 1.2 em unless the workload sets one.
 */
export function baseline(font: FontFamily, size: number, lineHeight = size * 1.2): number {
  const [ascent, descent] = metrics[font];
  return (lineHeight - (ascent + descent) * size) / 2 + ascent * size;
}

interface Label {
  readonly content: string;
  readonly font: FontFamily;
  readonly size: number;
  readonly weight?: number;
  readonly lineHeight?: number;
  readonly letterSpacing?: number;
  /** The top left of the line box. */
  readonly x: number;
  readonly y: number;
}

export function text(label: Label, color: string, extra = ""): string {
  const { x, y, font, size, weight = 400, lineHeight, letterSpacing = 0, content } = label;
  return `<text x="${x}" y="${num(y + baseline(font, size, lineHeight))}" font-family=${str(font)} font-size="${size}" font-weight="${weight}" letter-spacing="${letterSpacing}" fill=${str(color)} ${extra}>{${str(content)}}</text>`;
}

export const rect = (x: number, y: number, w: number, h: number, color: string, radius = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill=${str(color)}/>`;

export const disc = (x: string, y: string, size: number, color: string, extra = "") =>
  `<circle cx={${x} + ${num(size / 2)}} cy={${y} + ${num(size / 2)}} r="${size / 2}" fill=${str(color)} ${extra}/>`;
