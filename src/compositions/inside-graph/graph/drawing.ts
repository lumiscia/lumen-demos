import type { Composition, CompositionNode, HexColor, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../../shared/design/palette.js";
import { appear, disappear, move, product, sum, vector } from "../clock.js";
import type { Scalar } from "../clock.js";

export type ShapeParams = NonNullable<NodeInput<"shape">["params"]>;
export type TextParams = NonNullable<NodeInput<"text">["params"]>;
export interface Pose {
  readonly x: Scalar;
  readonly y: Scalar;
  readonly scale: Scalar;
}

export class Drawing {
  readonly layers: CompositionNode[] = [];

  constructor(readonly composition: Composition) {}

  shape(params: ShapeParams): CompositionNode {
    const node = this.composition.addNode({
      type: "shape",
      params: { geometry_kind: "rectangle", fill_paint: palette.ink, ...params },
    });
    this.layers.push(node);
    return node;
  }

  text(params: TextParams): CompositionNode {
    const node = this.composition.addNode({
      type: "text",
      params: {
        font_family: fonts.sans,
        font_size: 40,
        color: palette.ink,
        motion_blur: 180,
        ...params,
      },
    });
    this.layers.push(node);
    return node;
  }

  background(color: HexColor = palette.paper): void {
    this.shape({ width: 1920, height: 1080, fill_paint: color });
  }

  line(
    points: readonly (readonly [number, number])[],
    color: HexColor,
    width = 2,
    reveal: Scalar = 1,
  ): void {
    const [first, ...rest] = points;
    if (!first) return;
    this.layers.push(
      this.composition.addNode({
        type: "path",
        params: {
          data: `M ${first[0]} ${first[1]} ${rest.map(([x, y]) => `L ${x} ${y}`).join(" ")}`,
          fill_enabled: false,
          stroke_enabled: true,
          stroke_paint: color,
          stroke_width: width,
          trim_end: reveal,
        },
      }),
    );
  }

  output(): CompositionNode {
    const node = this.composition.addNode({ type: "raster_multimerge" });
    for (const layer of this.layers) this.composition.connect(layer, node, { toPort: "layers" });
    return node;
  }

  place(group: Drawing, pose: Pose): void {
    const transform = this.composition.addNode({
      type: "transform",
      params: {
        custom_pivot: true,
        pivot_x: 0,
        pivot_y: 0,
        scale_x: pose.scale,
        scale_y: pose.scale,
        translate_x: pose.x,
        translate_y: pose.y,
        motion_blur: 180,
      },
    });
    this.composition.connect(group.output(), transform, { toPort: "source" });
    this.layers.push(transform);
  }
}

export function at(pose: Pose, x: Scalar, y: Scalar): ReturnType<typeof vector> {
  return vector(sum(pose.x, product(x, pose.scale)), sum(pose.y, product(y, pose.scale)));
}

export function zoom(pose: Pose): ReturnType<typeof vector> {
  return vector(pose.scale, pose.scale);
}

export function pulse(
  draw: Drawing,
  x: Scalar,
  y: Scalar,
  color: HexColor = palette.orange,
  size = 16,
): void {
  draw.shape({
    width: size,
    height: size,
    position: vector(x, y),
    fill_paint: color,
    motion_blur: 180,
  });
}

export function heading(
  draw: Drawing,
  first: string,
  second: string,
  color: HexColor = palette.ink,
): void {
  const reveal = move(40, 0, 0.4, 1, "out_cubic");
  const opacity = product(appear(0.4, 0.8), disappear(2.4, 3));
  draw.text({
    content: first,
    font_size: 116,
    font_weight: 500,
    position: vector(110, sum(86, reveal)),
    opacity,
    color,
  });
  draw.text({
    content: second,
    font_family: fonts.serif,
    font_size: 128,
    position: vector(110, sum(205, reveal)),
    opacity,
    color,
  });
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
    font_size: 25,
    position: vector(x, y),
    color,
    opacity,
  });
}
