export type Expression =
  | number
  | { readonly name: string }
  | { readonly op: string; readonly args: readonly Expression[] };

export const str = (value: string) => JSON.stringify(value);
export const num = (value: number) => (Number.isInteger(value) ? value.toFixed(1) : String(value));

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

export const svg = (body: string) => `svgr!(<svg width="1920" height="1080">${body}</svg>)`;
export const transform = (values: readonly string[]) => `pose(${values.join(", ")})`;

interface Label {
  readonly content: string;
  readonly font: string;
  readonly size: number;
  readonly weight?: number;
  readonly x: number;
  readonly y: number;
}

export function text(label: Label, color: string, extra = ""): string {
  const { x, y, font, size, weight = 400, content } = label;
  const baseline = y + size * (font === "Instrument Serif" ? 0.94 : 0.95);
  return `<text x="${x}" y="${baseline}" font-family=${str(font)} font-size="${size}" font-weight="${weight}" fill=${str(color)} ${extra}>{${str(content)}}</text>`;
}

export const rect = (x: number, y: number, w: number, h: number, color: string, radius = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill=${str(color)}/>`;

export const disc = (x: string, y: string, size: number, color: string, extra = "") =>
  `<circle cx={${x} + ${num(size / 2)}} cy={${y} + ${num(size / 2)}} r="${size / 2}" fill=${str(color)} ${extra}/>`;
