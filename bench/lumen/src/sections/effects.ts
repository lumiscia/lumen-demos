import { ease, frame, key, keyframes, nodes as n, pow, vec2 } from "@lumiscia/lumen-sdk";
import type { Expr, GradientPaint, NodeValue } from "@lumiscia/lumen-sdk";
import {
  blend,
  blur,
  cards,
  colors,
  field,
  glow,
  mask,
  spec,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import type { Stop, Track } from "@lumen-demos/bench-workload/sections/effects";
import { backdrop, composition } from "../composition.js";

type Raster = NodeValue<"raster">;
type Drawing = NodeValue<"drawing">;

const easings = { linear: "linear", inOutSine: ease.inOutSine, outCubic: ease.outCubic } as const;

const animate = (track: Track): Expr<number> => {
  const [first, ...rest] = track.map((entry) =>
    key(entry.frame, entry.value, easings[entry.ease ?? "linear"]),
  );
  return keyframes(frame, first!, ...rest);
};

/**
 * The Lumen blur radius whose Gaussian has standard deviation `sigma`: a radius `r` blurs with
 * a standard deviation of `sqrt(r (r + 1) / 3)`.
 */
const radiusFor = (sigma: number): number => (Math.sqrt(1 + 12 * sigma * sigma) - 1) / 2;
const radiusForExpr = (sigma: Expr<number>): Expr<number> =>
  pow(sigma.mul(sigma).mul(12).add(1), 0.5).sub(1).div(2);

const hexAlpha = (alpha: number) =>
  Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0");
const stops = (entries: readonly Stop[]) =>
  entries.map((entry) => ({
    offset: entry.offset,
    color: `${entry.color}${hexAlpha(entry.alpha)}` as const,
  }));

const render = (...drawings: Drawing[]): Raster =>
  n.render_2d({ drawing: drawings.length === 1 ? drawings[0]! : n.merge_2d({ drawings }) });

const fill = (geometry: NodeValue<"geometry">, paint: `#${string}` | GradientPaint) =>
  n.fill_2d({ geometry, paint });

function gradientField(): Raster {
  const half = field.size / 2;
  return render(
    fill(
      n.shape_2d({
        position: vec2(spec.width / 2 - half, spec.height / 2 - half),
        width: field.size,
        height: field.size,
        anchor: vec2(half, half),
        rotation: animate(field.rotation),
      }),
      { type: "linear", start: [0, 0], end: [1, 0], stops: stops(field.stops) },
    ),
  );
}

function radialGlow(): Raster {
  const half = glow.size / 2;
  const scale = animate(glow.scale);
  return render(
    fill(
      n.shape_2d({
        geometry_kind: "ellipse",
        position: vec2(animate(glow.x).sub(half), glow.y - half),
        width: glow.size,
        height: glow.size,
        anchor: vec2(half, half),
        scale: vec2(scale, scale),
      }),
      { type: "radial", center: [0.5, 0.5], radius: 0.5, stops: stops(glow.stops) },
    ),
  );
}

function shadowedCards(): Raster {
  const { width, height, radius, label, shadow } = cards;
  return render(
    ...cards.items.map((card) =>
      n.merge_2d({
        position: vec2(card.x, animate(card.y)),
        drawings: [
          n.shadow_2d({
            shadows: [
              {
                color: colors.ink,
                opacity: shadow.opacity,
                offset: [0, shadow.offsetY],
                radius: radiusFor(shadow.sigma),
              },
            ],
            drawing: fill(n.shape_2d({ width, height, border_radius: radius }), colors.paper),
          }),
          fill(
            n.text_2d({
              content: card.label,
              font_family: label.font,
              font_size: label.size,
              font_weight: label.weight,
              line_height: label.size * 1.2,
              position: [label.inset, label.inset],
            }),
            colors.ink,
          ),
        ],
      }),
    ),
  );
}

/** The gradient panel, shown inside a circle that grows from its left edge. */
function wipePanel(base: Raster): Raster {
  const { x, y, width, height, text, centre } = wipe;
  const panel = render(
    fill(n.shape_2d({ position: vec2(x, y), width, height }), {
      type: "linear",
      start: [0, 0],
      end: [1, 1],
      stops: stops(wipe.stops),
    }),
    fill(
      n.text_2d({
        content: text.content,
        font_family: text.font,
        font_size: text.size,
        line_height: text.size * 1.2,
        position: vec2(text.x, text.y),
      }),
      colors.paper,
    ),
  );
  const radius = animate(wipe.radius);
  const circle = render(
    fill(
      n.shape_2d({
        geometry_kind: "ellipse",
        position: vec2(radius.mul(-1).add(x + centre.x), radius.mul(-1).add(y + centre.y)),
        width: radius.mul(2),
        height: radius.mul(2),
      }),
      "#ffffff",
    ),
  );
  return n.merge({ base, overlay: panel, mask: circle });
}

function blurredGroup(): Raster {
  const { text, shapes } = blur;
  const group = render(
    fill(
      n.text_2d({
        content: text.content,
        font_family: text.font,
        font_size: text.size,
        font_weight: text.weight,
        line_height: text.size * 1.2,
        position: vec2(text.x, text.y),
      }),
      colors.ink,
    ),
    ...shapes.map((shape) =>
      fill(
        n.shape_2d({
          geometry_kind: shape.kind,
          position: vec2(shape.x, shape.y),
          width: shape.width,
          height: shape.height,
        }),
        shape.color,
      ),
    ),
  );
  return n.blur({ source: group, radius: radiusForExpr(animate(blur.sigma)) });
}

/** A repeating gradient strip sliding behind the type, kept only where the type covers it. */
function maskedType(base: Raster): Raster {
  const { text, period } = mask;
  const type = n.text({
    content: text.content,
    font_family: text.font,
    font_size: text.size,
    font_weight: text.weight,
    line_height: text.size * 1.2,
    color: "#ffffff",
    position: vec2(text.x, text.y),
  });
  const strip = render(
    fill(
      n.shape_2d({
        position: vec2(animate(mask.offset).add(text.x), text.y),
        width: period * 2,
        height: text.size * 1.2,
      }),
      { type: "linear", start: [0, 0], end: [0.5, 0], spread: "repeat", stops: stops(mask.stops) },
    ),
  );
  return n.merge({ base, overlay: strip, mask: type });
}

const disc = (
  x: Expr<number> | number,
  y: Expr<number> | number,
  size: number,
  color: `#${string}`,
) =>
  render(
    fill(
      n.shape_2d({ geometry_kind: "ellipse", position: vec2(x, y), width: size, height: size }),
      color,
    ),
  );

function blended(base: Raster): Raster {
  const { square, disc: blue, multiply, screen } = blend;
  const flat = n.raster_multimerge({
    layers: [
      base,
      render(
        fill(
          n.shape_2d({
            position: vec2(square.x, square.y),
            width: square.size,
            height: square.size,
            border_radius: square.radius,
          }),
          square.color,
        ),
      ),
      disc(blue.x, blue.y, blue.size, blue.color),
    ],
  });
  const multiplied = n.merge({
    base: flat,
    overlay: disc(animate(multiply.x), multiply.y, multiply.size, multiply.color),
    blend_mode: "multiply",
  });
  return n.merge({
    base: multiplied,
    overlay: disc(screen.x, animate(screen.y), screen.size, screen.color),
    blend_mode: "screen",
  });
}

/** Native gradients, shadows, blur, masks and blend modes, layered lowest first. */
export function create() {
  const ground = n.raster_multimerge({
    layers: [backdrop(spec, colors.paper), gradientField(), radialGlow(), shadowedCards()],
  });
  const withBlur = n.raster_multimerge({ layers: [wipePanel(ground), blurredGroup()] });
  return composition(spec).addOutput(blended(maskedType(withBlur)));
}
