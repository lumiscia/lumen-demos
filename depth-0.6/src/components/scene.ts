import { nodes as n } from "@lumiscia/lumen-shared";
import type { NodeValue } from "@lumiscia/lumen-shared";
import { INK } from "../theme.js";

type RenderOptions = Omit<Parameters<typeof n.render_3d>[0], "scene">;

/** A scene drawn through a camera, tone mapped, fading into the film's black with distance. */
export const view = (scene: NodeValue<"scene">, options: RenderOptions = {}) =>
  n.render_3d({ tone_mapping: "agx", fog_color: INK, scene, ...options });

export const black = () => n.background({ paint: INK });
