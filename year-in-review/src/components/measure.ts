import { expr, nodes as n } from "@lumiscia/lumen-shared";
import type { Composition, Expr } from "@lumiscia/lumen-shared";

import { layout, type Setting } from "./type.js";

export interface Measured {
  /** Its widest line. */
  readonly width: Expr<number>;
  /** Its lines at the default line height of 1.2 sizes. */
  readonly height: Expr<number>;
}

/** Lays text out as the engine will, from a text node of its own that is never drawn. */
export type Measure = (setting: Setting) => Measured;

export function measurer(composition: Composition): Measure {
  return (setting) => {
    const { id } = composition.addNode(n.text(layout(setting)));
    return {
      width: expr<number>`text_width(node(${id}))`,
      height: expr<number>`text_height(node(${id}))`,
    };
  };
}
