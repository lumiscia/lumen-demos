/** A small numeric AST, evaluated identically in JavaScript and Lumen expressions. */
export type Scalar = number | { readonly op: Operation; readonly args: readonly Scalar[] };
type Operation = "time" | "add" | "mul" | "div" | "min" | "max" | "sin" | "floor";
const operation = (op: Operation, ...args: Scalar[]): Scalar => ({ op, args });
export const time: Scalar = operation("time");
export const add = (...args: Scalar[]): Scalar => operation("add", ...args);
export const mul = (...args: Scalar[]): Scalar => operation("mul", ...args);
export const div = (a: Scalar, b: Scalar): Scalar => operation("div", a, b);
export const min = (...args: Scalar[]): Scalar => operation("min", ...args);
export const max = (...args: Scalar[]): Scalar => operation("max", ...args);
export const sin = (a: Scalar): Scalar => operation("sin", a);
export const floor = (a: Scalar): Scalar => operation("floor", a);
export const clamp = (a: Scalar): Scalar => min(1, max(0, a));
export const cube = (a: Scalar): Scalar => mul(a, a, a);
export const subtract = (a: Scalar, b: Scalar): Scalar => add(a, mul(-1, b));
export const modulo = (a: Scalar, b: number): Scalar => subtract(a, mul(b, floor(div(a, b))));

export function evaluate(value: Scalar, seconds: number): number {
  if (typeof value === "number") return value;
  const args = value.args.map((arg) => evaluate(arg, seconds));
  const [a = 0, b = 1] = args;
  switch (value.op) {
    case "time":
      return seconds;
    case "add":
      return args.reduce((sum, x) => sum + x, 0);
    case "mul":
      return args.reduce((product, x) => product * x, 1);
    case "div":
      return a / b;
    case "min":
      return Math.min(...args);
    case "max":
      return Math.max(...args);
    case "sin":
      return Math.sin(a);
    case "floor":
      return Math.floor(a);
  }
}

export function expression(value: Scalar): string {
  if (typeof value === "number") return String(value);
  const args = value.args.map(expression);
  switch (value.op) {
    case "time":
      return "time";
    case "add":
      return `(${args.join(" + ")})`;
    case "mul":
      return `(${args.join(" * ")})`;
    case "div":
      return `(${args[0]} / ${args[1]})`;
    default:
      return `${value.op}(${args.join(", ")})`;
  }
}
