import { expr, nodes as n } from "@lumiscia/lumen-sdk";
import type { Composition, Expr } from "@lumiscia/lumen-sdk";

import { textParams, type Setting } from "./text.js";

/** The width of text laid out as the engine will lay it out, measured from a text node of its own that is never drawn. */
export type Measure = (setting: Setting) => Expr<number>;

export function measurer(composition: Composition): Measure {
  return (setting) => {
    const { id } = composition.addNode(n.text(textParams(setting)));
    return expr<number>`text_width(node(${id}))`;
  };
}
