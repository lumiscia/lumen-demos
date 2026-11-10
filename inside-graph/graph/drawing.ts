import type { Composition, CompositionNode, HexColor, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { product, sum, vector } from "../clock.js";
import type { Point, Scalar } from "../clock.js";

export type ShapeParams = NonNullable<NodeInput<"shape">["params"]>;
export type TextParams = NonNullable<NodeInput<"text">["params"]>;
export type PathParams = NonNullable<NodeInput<"path">["params"]>;

/** Where a 960 × 540 artwork-space drawing sits on screen. */
export interface Pose {
  readonly x: Scalar;
  readonly y: Scalar;
  readonly scale: Scalar;
}

/** Collects layers in paint order for one raster_multimerge. */
export class Drawing {
  readonly layers: CompositionNode[] = [];

  constructor(readonly composition: Composition) {}

  shape(params: ShapeParams): CompositionNode {
    return this.add(
      this.composition.addNode({
        type: "shape",
        params: { geometry_kind: "rectangle", fill_paint: palette.ink, ...params },
      }),
    );
  }

  text(params: TextParams): CompositionNode {
    return this.add(
      this.composition.addNode({
        type: "text",
        params: { font_family: fonts.sans, font_size: 40, color: palette.ink, ...params },
      }),
    );
  }

  path(params: PathParams): CompositionNode {
    return this.add(
      this.composition.addNode({
        type: "path",
        params: { fill_enabled: false, stroke_enabled: true, ...params },
      }),
    );
  }

  output(): CompositionNode {
    const node = this.composition.addNode({ type: "raster_multimerge" });
    for (const layer of this.layers) this.composition.connect(layer, node, { toPort: "layers" });
    return node;
  }

  private add(node: CompositionNode): CompositionNode {
    this.layers.push(node);
    return node;
  }
}

export function at(pose: Pose, x: Scalar, y: Scalar) {
  return vector(sum(pose.x, product(x, pose.scale)), sum(pose.y, product(y, pose.scale)));
}

export function zoom(pose: Pose) {
  return vector(pose.scale, pose.scale);
}

export function polyline(points: readonly Point[]): string {
  return points.map(([x, y], index) => `${index ? "L" : "M"} ${x} ${y}`).join(" ");
}

export function label(
  draw: Drawing,
  content: string,
  x: Scalar,
  y: Scalar,
  color: HexColor = palette.ink,
  opacity: Scalar = 1,
): void {
  draw.text({
    content,
    font_family: fonts.mono,
    font_size: 22,
    letter_spacing: 1,
    position: vector(x, y),
    color,
    opacity,
  });
}

/** Screen coordinates of a point in a pose's local space. */
export function local(pose: Pose, x: number, y: number): { x: Scalar; y: Scalar } {
  return { x: sum(pose.x, product(x, pose.scale)), y: sum(pose.y, product(y, pose.scale)) };
}
