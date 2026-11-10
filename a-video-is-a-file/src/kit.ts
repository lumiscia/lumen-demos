import * as fontkit from "fontkit";
import {
  ease,
  expr,
  frame,
  key,
  keyframes,
  tween,
  type Composition,
  type Expr,
  type ExpressionInput,
  type NodeInput,
  type NodeKind,
  type NodeReference,
  type Paint,
  type Vec2,
} from "@lumiscia/lumen-shared";

import { fontBytes } from "./environment.js";
import { cells, screen } from "./shaders.js";
import { count, pulse } from "./track.js";

export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** Margin that type keeps from the frame's edges, and the width that leaves. */
export const M = 70;
export const FULL = W - 2 * M;

export const BLACK = "#000000";
export const WHITE = "#ffffff";
export const PANEL = "#161616";
export const LINE = "#2c2c2c";
export const DIM = "#8a8a8a";
export const ORANGE = "#ee5b24";
export const GREEN = "#3ddc84";
export const PINK = "#f6456a";
export const BLUE = "#7d9bff";
export const CLEAR = "#00000000";

export const SANS = "Geist";
export const MONO = "Geist Mono";
export const SERIF = "Instrument Serif";
/** Weight of the big lines. */
export const HEAVY = 600;

// Cell sizes: the grid's font size, which is a cell's height.
export const SMALL = 32;
export const MEDIUM = 48;
export const LARGE = 96;
export const HUGE = 240;

export type Ref = NodeReference;
export type Hex = `#${string}`;
export type Num = number | Expr<number>;

/** `1` while `condition` holds, else `0`; `condition` is expression source such as `frame < 12`. */
export function when(condition: string, then: Num = 1, otherwise: Num = 0): Expr<number> {
  return expr<number>(`if(${condition}, ${src(then)}, ${src(otherwise)})`);
}

/** The value of the first window `[from, to)` that holds the frame, else `rest`. */
export function windows(
  list: readonly (readonly [number, number, Num])[],
  rest: Num = 0,
): Expr<number> {
  return list.reduceRight<Expr<number>>(
    (otherwise, [from, to, value]) => when(`frame >= ${from} && frame < ${to}`, value, otherwise),
    typeof rest === "number" ? expr<number>(String(rest)) : rest,
  );
}

/** The frame held for `n` frames at a time, which is what makes motion stutter. */
export function stepped(n = 2): Expr<number> {
  return expr<number>(`(floor(frame / ${n}) * ${n})`);
}

export function src(value: Num | Expr): string {
  return typeof value === "number" ? String(value) : value.toString().slice(1);
}

// --------------------------------------------------------------------------- type metrics

const faces = new Map<string, fontkit.Font>();

function face(family: string, weight: number): fontkit.Font {
  const id = `${family}/${weight}`;
  let font = faces.get(id);
  if (font === undefined) {
    const bytes = fontBytes.get(family);
    if (bytes === undefined) {
      throw new Error(`No font file for \`${family}\`.`);
    }
    const base = fontkit.create(bytes as Buffer) as fontkit.Font;
    font = Object.keys(base.variationAxes).length > 0 ? base.getVariation({ wght: weight }) : base;
    faces.set(id, font);
  }
  return font;
}

export interface Measured {
  readonly width: number;
  /** Left edge of each glyph, then the right edge of the last. Ligatures are off, so a glyph is a character. */
  readonly xs: readonly number[];
}

export function measure(text: string, size: number, weight = 500, family = SANS): Measured {
  const font = face(family, weight);
  const run = font.layout(text, { liga: false, dlig: false });
  const xs = [0];
  for (const position of run.positions) {
    xs.push((xs.at(-1) ?? 0) + (position.xAdvance * size) / font.unitsPerEm);
  }
  return { width: xs.at(-1) ?? 0, xs };
}

/** The font size at which `text` is `width` wide. */
export function fit(text: string, width: number, weight = HEAVY, family = SANS): number {
  return Math.floor((width / measure(text, 1000, weight, family).width) * 1000);
}

/** A text node's `position.y` that puts its first baseline at `baseline`, for the default line height. */
export function top(baseline: number, size: number): number {
  return baseline - 0.955 * size;
}

// --------------------------------------------------------------------------- the stage

export interface TextOptions {
  readonly weight?: number;
  readonly color?: ExpressionInput<Paint>;
  readonly family?: string;
  readonly params?: NonNullable<NodeInput<"text">["params"]>;
}

export interface TypedLine {
  readonly node: Ref;
  readonly cursor: Ref;
  readonly width: number;
  /** The frame the last character lands on. */
  readonly done: number;
}

export interface CellOptions {
  /** Font size of the grid, which is also the cell's height; a cell is 0.6 of it wide. */
  readonly size: number;
  /** Characters of the source skipped before the first cell. */
  readonly offset?: number;
  readonly gain?: Num;
  readonly reveal?: Num;
  readonly drop?: Num;
  readonly seed?: Num;
  readonly dots?: Num;
  readonly mono?: Num;
  /** Pixels the page of text has moved up and to the left under the picture; keep them whole. */
  readonly scroll?: Vec2 | Expr<Vec2>;
}

export interface MoveOptions {
  readonly x?: Num;
  readonly y?: Num;
  readonly scale?: Num;
  readonly rotate?: Num;
  /** The point that scaling holds still; the centre of the frame if not given. */
  readonly pivot?: readonly [number, number];
  /** Shutter angle of the smear the move leaves. */
  readonly blur?: number;
}

/** A direction to fly in from or out toward, in frame widths and heights. */
export type Side = readonly [number, number];

/** Right-aligns a text node at `M` to the far margin. */
export const RIGHT = { max_width: FULL, alignment_horizontal: "right" } as const;

export interface SlamOptions {
  /** The scale it arrives at. */
  readonly from?: number;
  readonly frames?: number;
  readonly pivot?: readonly [number, number];
  /** The zoom blur it arrives with. */
  readonly blur?: number;
}

export type ScreenOptions = NonNullable<Parameters<typeof screen.node>[0]>;

/** A composition under construction, with the film's own vocabulary on top of `addNode`. */
export class Stage {
  readonly c: Composition;
  /** The text the cells are set in. */
  readonly source: string;

  constructor(c: Composition, source: string) {
    this.c = c;
    this.source = source;
  }

  /** Where `marker` first appears in the source, or 0, as an offset for `cells`. */
  find(marker: string): number {
    return Math.max(0, this.source.indexOf(marker));
  }

  /** The `cells` offset that prints `marker` starting at the pixel `(x, y)` of a grid of `size`. */
  at(marker: string, x: number, y: number, size: number): number {
    const columns = Math.ceil(W / (size * 0.6));
    const cell = Math.floor(y / size) * columns + Math.floor(x / (size * 0.6));
    return Math.max(0, this.find(marker) - cell);
  }

  add<K extends NodeKind>(node: NodeInput<K> & { readonly type: K }): Ref {
    return this.c.addNode(node);
  }

  bg(paint: Hex): Ref {
    return this.add({ type: "background", params: { paint } });
  }

  stack(...layers: readonly Ref[]): Ref {
    return this.add({ type: "raster_multimerge", inputs: { layers } });
  }

  masked(base: Ref, overlay: Ref, mask: Ref, luma = false): Ref {
    return this.add({
      type: "merge",
      params: { mask_mode: luma ? "luma" : "alpha" },
      inputs: { base, overlay, mask },
    });
  }

  rect(
    x: Num,
    y: Num,
    width: Num,
    height: Num,
    fill: ExpressionInput<Paint>,
    params: NonNullable<NodeInput<"shape">["params"]> = {},
  ): Ref {
    return this.add({
      type: "shape",
      params: {
        geometry_kind: "rectangle",
        position: vec(x, y),
        width,
        height,
        fill_paint: fill,
        ...params,
      },
    });
  }

  /** An outlined rectangle. */
  frame(
    x: Num,
    y: Num,
    width: Num,
    height: Num,
    stroke: Hex,
    strokeWidth = 2,
    radius: Num = 0,
  ): Ref {
    return this.add({
      type: "shape",
      params: {
        geometry_kind: "rectangle",
        position: vec(x, y),
        width,
        height,
        border_radius: radius,
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: stroke,
        stroke_width: strokeWidth,
      },
    });
  }

  disc(
    cx: Num,
    cy: Num,
    diameter: number,
    fill: ExpressionInput<Paint>,
    params: NonNullable<NodeInput<"shape">["params"]> = {},
  ): Ref {
    return this.add({
      type: "shape",
      params: {
        geometry_kind: "ellipse",
        position: vec(sub(cx, diameter / 2), sub(cy, diameter / 2)),
        width: diameter,
        height: diameter,
        fill_paint: fill,
        ...params,
      },
    });
  }

  line(
    data: string | Expr<string>,
    stroke: ExpressionInput<Paint>,
    width = 2,
    params: NonNullable<NodeInput<"path">["params"]> = {},
  ): Ref {
    return this.add({
      type: "path",
      params: {
        data,
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: stroke,
        stroke_width: width,
        ...params,
      },
    });
  }

  /** Text whose first baseline sits at `baseline`. */
  text(
    content: string | Expr<string>,
    x: Num,
    baseline: Num,
    size: number,
    options: TextOptions = {},
  ): Ref {
    return this.add({
      type: "text",
      params: {
        content,
        font_family: options.family ?? SANS,
        font_weight: options.weight ?? 500,
        font_size: size,
        color: options.color ?? WHITE,
        position: vec(x, sub(baseline, 0.955 * size)),
        font_features: { liga: 0, dlig: 0 },
        ...options.params,
      },
    });
  }

  /** A small monospace label, the voice of every readout. */
  label(
    content: string | Expr<string>,
    x: Num,
    baseline: Num,
    color: Hex = DIM,
    size = 20,
    params: TextOptions["params"] = {},
  ): Ref {
    return this.text(content, x, baseline, size, { family: MONO, weight: 500, color, params });
  }

  /**
   * A line typed one character at a time, character `i` on frame `at[i]`, with the block cursor
   * that follows it and blinks once it is done.
   */
  typed(
    content: string,
    x: number,
    baseline: number,
    size: number,
    at: readonly number[],
    options: TextOptions & { readonly blink?: number } = {},
  ): TypedLine {
    const blink = options.blink ?? 32;
    const { width, xs } = measure(content, size, options.weight ?? 500, options.family ?? SANS);
    const node = this.text(content, x, baseline, size, {
      ...options,
      params: { glyph_opacity: when(`glyph < ${src(count(at))}`), ...options.params },
    });
    const start = at[0] ?? 0;
    const done = at.at(-1) ?? 0;
    const cursor = this.rect(
      keyframes(
        frame,
        "hold",
        key(start - 1, x),
        ...at.map((frameAt, i) => key(frameAt, x + (xs[i + 1] ?? 0))),
      ).add(size * 0.07),
      baseline - size * 0.74,
      size * 0.46,
      size * 0.86,
      options.color ?? WHITE,
      { opacity: when(`frame < ${done + 6} || mod(frame - ${done}, ${blink}) < ${blink / 2}`) },
    );
    return { node, cursor, width, done };
  }

  /**
   * The tracking marks of a motion tool around a box: its outline, corner handles, anchor point
   * and a readout above it.
   */
  track(
    x: number,
    y: number,
    width: number,
    height: number,
    readout: string,
    color: Hex = ORANGE,
  ): Ref {
    const handle = 9;
    const corners = [
      [x, y],
      [x + width, y],
      [x, y + height],
      [x + width, y + height],
    ] as const;
    return this.stack(
      this.frame(x, y, width, height, color, 2),
      ...corners.map(([cx, cy]) =>
        this.rect(cx - handle / 2, cy - handle / 2, handle, handle, color),
      ),
      this.disc(x + width / 2, y + height / 2, 9, GREEN),
      this.label(readout, x, y - 14, WHITE, 18),
    );
  }

  /**
   * A dashed motion path ending in an arrowhead. `points` are the control points of one cubic,
   * and `march` is how far its dashes have run toward the head, in pixels.
   */
  arrow(
    points: readonly [Vec2, Vec2, Vec2, Vec2],
    color: Hex = WHITE,
    trim: Num = 1,
    march: Num = 0,
  ): Ref {
    const [a, b, c, d] = points;
    const angle = Math.atan2(d[1] - c[1], d[0] - c[0]);
    const wing = (turn: number): string =>
      `${(d[0] - 16 * Math.cos(angle + turn)).toFixed(1)} ${(d[1] - 16 * Math.sin(angle + turn)).toFixed(1)}`;
    return this.stack(
      this.line(`M ${a[0]} ${a[1]} C ${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`, color, 2, {
        stroke_dash: [9, 9],
        stroke_dash_offset: typeof march === "number" ? -march : march.mul(-1),
        trim_end: trim,
      }),
      this.line(`M ${wing(0.45)} L ${d[0]} ${d[1]} L ${wing(-0.45)}`, color, 2, {
        opacity: typeof trim === "number" ? 1 : when(`${src(trim)} >= 0.98`),
      }),
    );
  }

  /**
   * A full frame of the film's own source in monospace, with the three weights the cell shader
   * picks from in its red, green and blue channels.
   */
  grid(size: number, offset = 0): Ref {
    const cell: Vec2 = [size * 0.6, size];
    const columns = Math.ceil(W / cell[0]);
    const rows = Math.ceil(H / cell[1]);
    const perNode = Math.max(1, Math.floor(2048 / columns));
    const start = Math.max(0, offset) % Math.max(1, this.source.length - columns * rows);
    const layers: Ref[] = [];
    for (const [weight, color] of [
      [300, "#ff0000"],
      [600, "#00ff00"],
      [900, "#0000ff"],
    ] as const) {
      for (let row = 0; row < rows; row += perNode) {
        const lines: string[] = [];
        for (let r = row; r < Math.min(row + perNode, rows); r += 1) {
          lines.push(this.source.slice(start + r * columns, start + (r + 1) * columns));
        }
        layers.push(
          this.add({
            type: "text",
            params: {
              content: this.source === "" ? "" : lines.join("\n"),
              font_family: MONO,
              font_weight: weight,
              font_size: size,
              line_height: size,
              color,
              position: [0, row * cell[1]],
              font_features: { liga: 0, calt: 0 },
            },
          }),
        );
      }
    }
    return this.add({
      type: "raster_multimerge",
      params: { blend_mode: "add" },
      inputs: { layers },
    });
  }

  /** `picture` printed in the film's source: one cell per character, weight by brightness. */
  cells(picture: Ref, options: CellOptions): Ref {
    return this.add({
      ...cells.node({
        cell: [options.size * 0.6, options.size],
        gain: options.gain ?? 1,
        reveal: options.reveal ?? -1,
        drop: options.drop ?? 0,
        seed: options.seed ?? 0,
        dots: options.dots ?? 0,
        mono: options.mono ?? 0,
        scroll: options.scroll ?? [0, 0],
      }),
      inputs: { source: [picture, this.grid(options.size, options.offset)] },
    });
  }

  /**
   * `picture`, an opaque frame, set in the film's source instead of drawn: white characters on
   * black, or black on white if `light` says its ground is white.
   */
  printed(picture: Ref, size: number, light = false, options: Partial<CellOptions> = {}): Ref {
    const dark = light ? this.screen(picture, { invert: 1 }) : picture;
    const set = this.stack(this.bg(BLACK), this.cells(dark, { mono: 1, ...options, size }));
    return light ? this.screen(set, { invert: 1 }) : set;
  }

  /** `picture` swapped for the next of `others` for `hold` frames on each of `hits`. */
  bursts(picture: Ref, others: readonly Ref[], hits: readonly number[], hold = 3): Ref {
    const sorted = [...hits].sort((a, b) => a - b);
    const keys = sorted.flatMap((hit, i) => {
      const until = Math.min(hit + hold, sorted[i + 1] ?? Infinity);
      return [key(hit, 1 + (i % others.length)), key(until, 0)];
    });
    return hits.length === 0
      ? picture
      : this.pick(keyframes(frame, "hold", key(-1, 0), ...keys), picture, ...others);
  }

  /** The glitch and screen pass over an opaque frame. */
  screen(picture: Ref, options: ScreenOptions): Ref {
    return this.add({ ...screen.node(options), inputs: { source: picture } });
  }

  /** `picture` moved and scaled as a whole. */
  move(picture: Ref, options: MoveOptions): Ref {
    const { pivot } = options;
    return this.add({
      type: "transform",
      params: {
        ...(pivot === undefined
          ? {}
          : { custom_pivot: true, pivot_x: pivot[0], pivot_y: pivot[1] }),
        translate_x: options.x ?? 0,
        translate_y: options.y ?? 0,
        scale_x: options.scale ?? 1,
        scale_y: options.scale ?? 1,
        rotate: options.rotate ?? 0,
        motion_blur: options.blur ?? 0,
      },
      inputs: { source: picture },
    });
  }

  /** `picture` flying in from `from` over `frames` from frame `at`, smeared by the move. */
  arrive(picture: Ref, from: Side, at = 0, frames = 10): Ref {
    const left = tween(1, 0, at, frames, ease.outExpo);
    return this.move(picture, { x: left.mul(from[0] * W), y: left.mul(from[1] * H), blur: 200 });
  }

  /** `picture` flying off toward `to` over `frames` from frame `at`. */
  leave(picture: Ref, to: Side, at: number, frames = 7): Ref {
    const gone = tween(0, 1, at, frames, ease.inCubic);
    return this.move(picture, { x: gone.mul(to[0] * W), y: gone.mul(to[1] * H), blur: 200 });
  }

  /** `picture` streaked along the rays from `center`, by `amount` of each pixel's distance from it. */
  zoom(picture: Ref, amount: Num, center: readonly [number, number] = [W / 2, H / 2]): Ref {
    return this.add({
      type: "zoom_blur",
      params: { amount, center: [center[0], center[1]] },
      inputs: { source: picture },
    });
  }

  /** `picture` landing on frame `at`: it arrives oversized and streaked and is still `frames` later. */
  slam(picture: Ref, at: number, options: SlamOptions = {}): Ref {
    const frames = options.frames ?? 8;
    const moved = this.move(picture, {
      ...(options.pivot === undefined ? {} : { pivot: options.pivot }),
      scale: tween(options.from ?? 1.2, 1, at, frames, ease.outExpo),
    });
    return this.zoom(
      moved,
      tween(options.blur ?? 0.3, 0, at, frames, ease.outCubic),
      options.pivot,
    );
  }

  /** `picture` kicked toward the camera on each of `hits`, by `amount` of its size. */
  punch(
    picture: Ref,
    hits: readonly number[],
    amount = 0.04,
    pivot?: readonly [number, number],
  ): Ref {
    if (hits.length === 0) {
      return picture;
    }
    const moved = this.move(picture, {
      ...(pivot === undefined ? {} : { pivot }),
      scale: pulse(hits, 7, amount).add(1),
    });
    return this.zoom(moved, pulse(hits, 5, amount * 3), pivot);
  }

  /** `overlay` inverting whatever of `base` it covers. Both are black and white. */
  difference(base: Ref, overlay: Ref): Ref {
    return this.add({
      type: "merge",
      params: { blend_mode: "difference" },
      inputs: { base, overlay },
    });
  }

  show(picture: Ref, opacity: Num): Ref {
    return this.add({ type: "opacity", params: { opacity }, inputs: { source: picture } });
  }

  /** `picture` sampled at `at` instead of the current frame. */
  retime(picture: Ref, at: Expr<number>): Ref {
    return this.add({ type: "time_remap", params: { frame: at }, inputs: { source: picture } });
  }

  /** One of `layers`, chosen by index. */
  pick(index: Expr<number>, ...layers: readonly Ref[]): Ref {
    return this.add({ type: "switch", params: { selected_layer: index }, inputs: { layers } });
  }
}

export function vec(x: Num, y: Num): Vec2 | Expr<Vec2> {
  return typeof x === "number" && typeof y === "number"
    ? [x, y]
    : expr<Vec2>(`vec2(${src(x)}, ${src(y)})`);
}

export function sub(a: Num, b: number): Num {
  return typeof a === "number" ? a - b : a.sub(b);
}
