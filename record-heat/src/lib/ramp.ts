import { expressions as e, type Expr, type Num } from "@lumiscia/lumen-shared";

/** 0 until `value` reaches `at`, then rising linearly to 1 over `span`. */
export const ramp = (value: Expr<number>, at: Num, span: number): Expr<number> =>
  e.clamp(value.sub(at).div(span), 0, 1);
