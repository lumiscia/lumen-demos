/**
 * A numeric expression over named variables, compiled to a JavaScript function for the browsers
 * and to a Lumen expression string, so every tool evaluates the same formula.
 */
export type Term = number | { readonly name: string } | Operation;
interface Operation {
  readonly op: "add" | "mul" | "div" | "sin" | "cos" | "floor" | "min" | "max";
  readonly args: readonly Term[];
}
export type Bindings = Readonly<Record<string, number>>;

export const variable = (name: string): Term => ({ name });
export const time = variable("time");
export const add = (...args: Term[]): Term => ({ op: "add", args });
export const mul = (...args: Term[]): Term => ({ op: "mul", args });
export const div = (a: Term, b: Term): Term => ({ op: "div", args: [a, b] });
export const sin = (a: Term): Term => ({ op: "sin", args: [a] });
export const cos = (a: Term): Term => ({ op: "cos", args: [a] });
export const floor = (a: Term): Term => ({ op: "floor", args: [a] });
export const min = (...args: Term[]): Term => ({ op: "min", args });
export const max = (...args: Term[]): Term => ({ op: "max", args });
export const subtract = (a: Term, b: Term): Term => add(a, mul(-1, b));
export const clamp = (a: Term): Term => min(1, max(0, a));
export const modulo = (a: Term, b: number): Term => subtract(a, mul(b, floor(div(a, b))));

/** Compiles once, so evaluating a term per frame doesn't walk the tree. */
export function compile(term: Term): (bindings: Bindings) => number {
  if (typeof term === "number") return () => term;
  if ("name" in term) {
    const { name } = term;
    return (bindings) => {
      const value = bindings[name];
      if (value === undefined) throw new Error(`Unbound variable ${name}`);
      return value;
    };
  }
  const args = term.args.map(compile);
  const [a = () => 0, b = () => 1] = args;
  switch (term.op) {
    case "add":
      return (bindings) => args.reduce((sum, arg) => sum + arg(bindings), 0);
    case "mul":
      return (bindings) => args.reduce((product, arg) => product * arg(bindings), 1);
    case "div":
      return (bindings) => a(bindings) / b(bindings);
    case "sin":
      return (bindings) => Math.sin(a(bindings));
    case "cos":
      return (bindings) => Math.cos(a(bindings));
    case "floor":
      return (bindings) => Math.floor(a(bindings));
    case "min":
      return (bindings) => Math.min(...args.map((arg) => arg(bindings)));
    case "max":
      return (bindings) => Math.max(...args.map((arg) => arg(bindings)));
  }
}

/** The term as Lumen expression source; `name` maps each variable to what Lumen reads. */
export function expression(term: Term, name: (variable: string) => string = (v) => v): string {
  if (typeof term === "number") return String(term);
  if ("name" in term) return name(term.name);
  const args = term.args.map((arg) => expression(arg, name));
  switch (term.op) {
    case "add":
      return `(${args.join(" + ")})`;
    case "mul":
      return `(${args.join(" * ")})`;
    case "div":
      return `(${args[0]} / ${args[1]})`;
    default:
      return `${term.op}(${args.join(", ")})`;
  }
}
