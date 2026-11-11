import {
  ease,
  expr,
  frame,
  key,
  keyframes,
  random,
  tween,
  type Expr,
  type Key,
  type TextSpan,
} from "@lumiscia/lumen-shared";

import {
  BLACK,
  BLUE,
  CLEAR,
  DIM,
  FULL,
  H,
  HEAVY,
  LARGE,
  M,
  MEDIUM,
  MONO,
  ORANGE,
  PINK,
  SANS,
  SERIF,
  SMALL,
  W,
  WHITE,
  fit,
  measure,
  src,
  stepped,
  top,
  vec,
  when,
  windows,
  type Hex,
  type Ref,
  type ScreenOptions,
  type Stage,
} from "./kit.js";
import { PX, PY, finished } from "./hero.js";
import { FORMS, field, morph, picture, stages } from "./picture.js";
import { LEAD, THESIS } from "./setup.js";
import type { Shot } from "./shots.js";
import { count, pulse, steps, words } from "./track.js";

/** Blocks jump and rows slide for the last `n` frames, reshuffled every two frames. */
function breakup(frames: number, n = 6, strength = 1): ScreenOptions {
  const on = when(`frame >= ${frames - n}`);
  return {
    block: [192, 54],
    mosh: on.mul(0.32 * strength),
    tear: on.mul(0.3 * strength),
    band: 14,
    slide: 220,
    seed: stepped(2),
  };
}

// --------------------------------------------------------------------------- bar 5: A video is a file.

/** The claim, alone on white, with one mark on it. */
export const thesis: Shot = {
  name: "thesis",
  sixteenths: 16,
  build(s, t) {
    const small = 240;
    const big = Math.min(590, fit("a file.", FULL));
    const base = 880;
    const { width } = measure("a file.", big, HEAVY);
    const lock = t.f(4);
    const turn = t.f(12);
    const boxTop = base - 0.76 * big;
    const marks = s.show(
      s.move(
        s.track(
          M - 22,
          boxTop,
          width + 44,
          0.98 * big,
          `text   font_size ${big}   font_weight ${HEAVY}   x ${M}   y ${top(base, big).toFixed(0)}`,
        ),
        {
          pivot: [M + width / 2, boxTop + 0.49 * big],
          scale: tween(1.25, 1, lock, 10, ease.outExpo),
        },
      ),
      when(`frame >= ${lock}`),
    );
    const scene = s.stack(
      s.bg(WHITE),
      s.text(LEAD, M, 300, small, { weight: HEAVY, color: BLACK }),
      s.text("a file.", M, base, big, { weight: HEAVY, color: BLACK }),
      s.rect(M + width + big * 0.06, base - big * 0.72, big * 0.2, big * 0.74, BLACK, {
        opacity: when("mod(frame, 21) < 11"),
      }),
      marks,
    );
    const landed = s.punch(s.slam(scene, 0, { from: 1.2 }), [t.f(7), t.f(9)], 0.03);
    // On the last beat it turns to white on black, which the shots that follow stay in.
    const turned = s.screen(landed, {
      invert: when(`frame >= ${turn}`),
      split: pulse([turn, t.f(14)], 4, 10),
      seed: stepped(2),
    });
    return s.bursts(
      turned,
      [s.printed(turned, LARGE), s.printed(turned, MEDIUM)],
      [turn, t.f(14)],
      3,
    );
  },
};

// --------------------------------------------------------------------------- bar 6: edit the file

interface Look {
  readonly family: string;
  readonly weight: number;
  readonly size: number;
  readonly color: Hex;
  readonly rotation: number;
  readonly upper: boolean;
}

const PLAIN: Look = {
  family: SANS,
  weight: HEAVY,
  size: 200,
  color: WHITE,
  rotation: 0,
  upper: false,
};
// One param is rewritten on each hit, and the sentence is that node.
const EDITS: readonly {
  readonly six: number;
  readonly code: string;
  readonly look: Partial<Look>;
}[] = [
  { six: 0, code: `"font_weight": ${HEAVY}`, look: {} },
  { six: 1, code: '"font_weight": 900', look: { weight: 900 } },
  {
    six: 4,
    code: '"font_family": "Instrument Serif"',
    look: { family: SERIF, weight: 400, size: 250 },
  },
  { six: 7, code: '"font_size": 96', look: { size: 96 } },
  { six: 9, code: `"color": "${PINK}"`, look: { color: PINK } },
  { six: 11, code: '"rotation": -6', look: { rotation: -6 } },
  { six: 12, code: '"text_transform": "uppercase"', look: { upper: true, size: 172 } },
  { six: 15, code: `"font_weight": ${HEAVY}`, look: {} },
];

/** The file is edited, and the sentence it describes changes with it. */
export const edit: Shot = {
  name: "edit",
  sixteenths: 16,
  enter: 8,
  build(s, t) {
    const at = EDITS.map(({ six }) => t.f(six));
    const base = 380;
    const looks = EDITS.map(({ look }) => {
      const { family, weight, size, color, rotation, upper } = { ...PLAIN, ...look };
      return s.add({
        type: "text",
        params: {
          content: THESIS,
          font_family: family,
          font_weight: weight,
          font_size: size,
          color,
          position: [0, top(base - (200 - size) * 0.3, size)],
          max_width: W,
          alignment_horizontal: "center",
          anchor: [W / 2, size * 0.6],
          rotation,
          text_transform: upper ? "uppercase" : "none",
          font_features: { liga: 0, dlig: 0 },
        },
      });
    });
    const sentence = s.move(s.pick(count(at.slice(1)), ...looks), {
      pivot: [W / 2, base - 70],
      scale: pulse(at.slice(1), 6, 0.06).add(1),
    });

    const type = 50;
    const x = 400;
    const pitch = 74;
    const first = 630;
    const code = (text: string, row: number, color: Hex = DIM): Ref =>
      s.label(text, x, first + row * pitch, color, type);
    const changed = s.add({
      type: "text",
      params: {
        content: words(
          at,
          EDITS.map(({ code: line }) => line),
        ),
        font_family: MONO,
        font_weight: 600,
        font_size: type,
        color: BLACK,
        position: [x + 4 * type * 0.6, top(first + 3 * pitch, type)],
        highlight: {
          paint: expr(`if(${src(pulse(at.slice(1), 3))} > 0.01, ${ORANGE}, ${WHITE})`),
          padding: [16, 8],
        },
        font_features: { liga: 0, calt: 0 },
      },
    });
    const pointer = s.arrow(
      [
        [x + 1190, first + 3 * pitch - 16],
        [x + 1400, first + 3 * pitch - 30],
        [W / 2 + 760, base + 200],
        [W / 2 + 560, base + 80],
      ],
      WHITE,
      tween(0, 1, 2, 12, ease.outCubic),
      frame.mul(1.5),
    );
    const whole = s.stack(
      s.bg(BLACK),
      sentence,
      code('{ "type": "text",', 0),
      code('  "params": {', 1),
      code(`    "content": "${THESIS}",`, 2),
      changed,
      code("  } }", 4),
      pointer,
    );
    const glitched = s.screen(whole, { ...breakup(t.frames, 3), split: pulse(at.slice(1), 3, 8) });
    return s.arrive(glitched, [0, 1], 0, 8);
  },
};

// --------------------------------------------------------------------------- the headline and the graph of bars 7 to 10

const HEAD = 230;
const HEAD_BASE = 290;
const ROLL = 12;

/** "`to` it." as the headline. Given `from`, that verb rolls off above it as `to` rolls up. */
function headline(s: Stage, to: string, from?: string): readonly Ref[] {
  const after = (word: string): number => M + measure(`${word} `, HEAD, HEAVY).width;
  if (from === undefined) {
    return [s.text(`${to} it.`, M, HEAD_BASE, HEAD, { weight: HEAVY })];
  }
  const up = tween(0, 1, 0, ROLL, ease.outExpo);
  const lift = HEAD * 1.2;
  const options = { weight: HEAVY, params: { motion_blur: 180 } } as const;
  const pair = s.stack(
    s.text(from, M, up.mul(-lift).add(HEAD_BASE), HEAD, options),
    s.text(to, M, up.mul(-lift).add(HEAD_BASE + lift), HEAD, options),
  );
  const wide = Math.max(measure(from, HEAD, HEAVY).width, measure(to, HEAD, HEAVY).width);
  const slot = s.rect(M - 20, HEAD_BASE - 0.86 * HEAD, wide + 40, HEAD * 1.16, WHITE);
  return [
    s.masked(s.bg(CLEAR), pair, slot),
    s.text("it.", tween(after(from), after(to), 0, ROLL, ease.outExpo), HEAD_BASE, HEAD, {
      weight: HEAVY,
    }),
  ];
}

// The picture's own graph, as the composition wires it, in a row along the foot of the frame.
const LABEL = 30;
const BOX_H = 66;
const PAD = 20;
const GAP = 44;
const CHAIN = 946;

function boxWidth(type: string): number {
  return type.length * LABEL * 0.6 + 2 * PAD;
}

const GRAPH = (() => {
  let x = M;
  const row = ["fractal_noise", "levels", "color_grade", "merge", "glow", "media_output"].map(
    (type) => {
      const node = { type, x, y: CHAIN };
      x += boxWidth(type) + GAP;
      return node;
    },
  );
  const [noise, levels, grade, merge, glow, output] = row as [Box, Box, Box, Box, Box, Box];
  const path = {
    type: "path",
    x: merge.x + (boxWidth("merge") - boxWidth("path")) / 2,
    y: CHAIN - 100,
  };
  return [noise, levels, grade, path, merge, glow, output] as const;
})();
interface Box {
  readonly type: string;
  readonly x: number;
  readonly y: number;
}
const WIRES = [
  [0, 1],
  [1, 2],
  [2, 4],
  [3, 4],
  [4, 5],
  [5, 6],
] as const;
/** Frames a signal takes to cross a wire. */
const FLOW = 14;

interface GraphOptions {
  /** Per node, the condition under which it is highlighted, as expression source. */
  readonly lit: (node: number) => string;
  /** The frame each node lands on; without it the whole graph is there from the first frame. */
  readonly land?: readonly number[];
  /** Where the output's dashed line leads. */
  readonly feed?: readonly [number, number];
}

/** The node graph: nodes drop into place, wires draw themselves, and a signal runs along each. */
function graph(s: Stage, options: GraphOptions): Ref {
  const { lit, land, feed } = options;
  const at = (node: number): number => land?.[node] ?? -100;
  const shown = (node: number): string => `frame >= ${at(node)}`;
  const inset = (BOX_H - LABEL * 1.2) / 2;
  const boxes = GRAPH.map(({ type, x, y }, i) =>
    s.add({
      type: "text",
      params: {
        content: type,
        font_family: MONO,
        font_weight: 500,
        font_size: LABEL,
        color: expr(`if(${lit(i)}, #000000, #ffffff)`),
        position: vec(x + PAD, tween(y + inset + 26, y + inset, at(i), 8, ease.outBack)),
        highlight: {
          paint: expr(`if(${lit(i)}, #ffffff, #242424)`),
          padding: [PAD, inset],
          radius: 12,
        },
        opacity: when(shown(i)),
        font_features: { liga: 0, calt: 0 },
      },
    }),
  );
  const wires: Ref[] = [];
  WIRES.forEach(([from, to], i) => {
    const a = GRAPH[from];
    const b = GRAPH[to];
    const down = a.x + boxWidth(a.type) / 2;
    const [x1, y1, x2, y2] =
      a.y === b.y
        ? [a.x + boxWidth(a.type), a.y + BOX_H / 2, b.x, b.y + BOX_H / 2]
        : [down, a.y + BOX_H, down, b.y];
    const drawn = Math.max(at(from), at(to)) + 6;
    const along = `(mod(frame + ${FLOW - i * 3}, ${FLOW}) / ${FLOW})`;
    wires.push(
      s.line(`M ${x1} ${y1} L ${x2} ${y2}`, "#8a8a8a", 3, {
        opacity: when(`frame >= ${drawn - 6}`),
        trim_end: tween(0, 1, drawn - 6, 6, ease.outCubic),
      }),
      s.disc(
        expr<number>(`${x1} + ${x2 - x1} * ${along}`),
        expr<number>(`${y1} + ${y2 - y1} * ${along}`),
        10,
        WHITE,
        {
          opacity: when(`frame >= ${drawn}`),
        },
      ),
    );
  });
  const out = GRAPH[6];
  const right = out.x + boxWidth(out.type);
  const lead =
    feed === undefined
      ? []
      : [
          s.show(
            s.arrow(
              [
                [right + 12, out.y + BOX_H / 2],
                [right + 200, out.y + BOX_H / 2],
                [feed[0], feed[1] + 220],
                [feed[0], feed[1] + 20],
              ],
              "#8a8a8a",
              tween(0, 1, at(6) + 2, 10, ease.outCubic),
              frame.mul(1.5),
            ),
            when(shown(6)),
          ),
        ];
  return s.stack(...wires, ...boxes, ...lead);
}

const NEVER = "frame < 0";
// The page of text climbs under the picture as it is printed.
const CLIMB = vec(0, expr<number>("floor(frame * 1.5)"));

// --------------------------------------------------------------------------- bar 7: Write it.

const NODES = [
  "fractal_noise",
  "levels",
  "color_grade",
  "path",
  "merge",
  "glow",
  "media_output",
] as const;

/** Each line of the file is a node: as it is typed the node joins the graph and the picture gains a step. */
export const write: Shot = {
  name: "write",
  sixteenths: 16,
  enter: 8,
  build(s, t) {
    const land = [2, t.f(1), t.f(2), t.f(3), t.f(7), t.f(9), t.f(12)];
    const view = { x: 1500, y: 490, side: 700 } as const;
    const zoom = view.side / 900;

    const built = stages(s, {
      cx: PX,
      cy: PY,
      form: morph([1, 0], 50, 30),
      scale: 0.9,
      rotation: frame.mul(0.3),
    });
    // Before the path cuts it, a node's output fills the frame; it is shown through a square.
    const square = (raster: Ref): Ref =>
      s.masked(s.bg(CLEAR), raster, s.rect(PX - 450, PY - 450, 900, 900, WHITE));
    const sofar = s.pick(
      count([land[1] ?? 0, land[2] ?? 0, land[4] ?? 0, land[5] ?? 0]),
      square(built.noise),
      square(built.levels),
      square(built.light),
      built.cut,
      built.full,
    );
    const popped = pulse(land, 6, 0.07).add(zoom);
    const placed = s.move(sofar, {
      pivot: [PX, PY],
      scale: popped,
      x: view.x - PX,
      y: view.y - PY,
    });
    const printed = s.cells(placed, {
      size: SMALL,
      offset: s.at('"type":"fractal_noise"', view.x - view.side / 2, view.y - view.side / 2, SMALL),
      scroll: CLIMB,
      gain: 1.5,
    });

    const lines = NODES.map((type, i) => {
      const start = land[i] ?? 0;
      const spans: TextSpan[] = [
        { text: '{ "type": ', color: DIM },
        { text: `"${type}"`, color: WHITE },
        { text: i === NODES.length - 1 ? " }" : " },", color: DIM },
      ];
      return s.add({
        type: "text",
        params: {
          content: spans,
          font_family: MONO,
          font_weight: 500,
          font_size: 46,
          position: [M, top(410 + i * 64, 46)],
          glyph_opacity: when(`glyph < (frame - ${start}) * 6`),
          opacity: when(`frame >= ${start}`),
          font_features: { liga: 0, calt: 0 },
        },
      });
    });
    const nodes = graph(s, {
      land,
      lit: (node) => `frame >= ${land[node] ?? 0} && frame < ${(land[node] ?? 0) + 5}`,
      feed: [view.x, view.y + view.side / 2],
    });
    const frameBox = s.frame(
      view.x - view.side / 2,
      view.y - view.side / 2,
      view.side,
      view.side,
      "#5a5a5a",
      2,
    );
    const back = s.screen(s.stack(s.bg(BLACK), printed), {
      split: pulse(land, 3, 8),
      scan: 0.1,
      seed: stepped(2),
    });
    const whole = s.screen(
      s.stack(back, frameBox, ...headline(s, "Write"), ...lines, nodes),
      breakup(t.frames, 4),
    );
    return s.arrive(whole, [1, 0], 0, 8);
  },
};

// --------------------------------------------------------------------------- bar 8: Diff it.

/** One value changes back and forth, and the form is that value. */
export const diff: Shot = {
  name: "diff",
  sixteenths: 16,
  build(s, t) {
    const flips = t.hits(6, 2).map((hit) => hit.frame);
    const small = 0.6;
    const large = 1.2;
    const keys: Expr<Key<number>>[] = [];
    flips.forEach((at, i) => {
      keys.push(
        key(at, i % 2 === 0 ? small : large, "out_back"),
        key(at + 4, i % 2 === 0 ? large : small, "hold"),
      );
    });
    const size = keyframes(frame, key(-1, small, "hold"), ...keys);
    const big = `mod(${src(count(flips))}, 2) >= 1`;

    const pose = {
      cx: PX + 40,
      cy: PY - 60,
      form: FORMS[2] ?? "",
      scale: size,
      rotation: frame.mul(0.5),
    } as const;
    const subject = picture(s, { ...pose, echoes: 3 });
    const printed = s.cells(subject, {
      size: SMALL,
      offset: s.at('"type":"path"', PX - 240, PY - 200, SMALL),
      scroll: CLIMB,
      gain: 1.6,
    });
    // The outline is drawn over its own text, so that the change of size reads at a glance.
    const outline = s.line(pose.form, WHITE, 5, {
      position: [pose.cx, pose.cy],
      scale: vec(size, size),
      rotation: pose.rotation,
    });
    const back = s.screen(s.stack(s.bg(BLACK), printed, outline), {
      split: pulse(flips, 3, 10),
      scan: 0.1,
      seed: stepped(2),
    });

    // The line that is in force is set solid, and the other falls back.
    const change = (text: string, baseline: number, color: Hex, on: string): Ref =>
      s.add({
        type: "text",
        params: {
          content: text,
          font_family: MONO,
          font_weight: HEAVY,
          font_size: 78,
          color: expr(`if(${on}, #000000, ${color})`),
          position: vec(tween(M - 60, M + 20, 4, 10, ease.outExpo), top(baseline, 78)),
          highlight: { paint: expr(`if(${on}, ${color}, #00000000)`), padding: [20, 12] },
          opacity: tween(0, 1, 4, 6),
          font_features: { liga: 0, calt: 0 },
        },
      });
    const minus = change(`- "scale": ${small.toFixed(2)}`, 530, PINK, `!(${big})`);
    const plus = change(`+ "scale": ${large.toFixed(2)}`, 670, BLUE, big);
    const nodes = graph(s, { lit: (node) => (node === 3 ? big : NEVER) });
    const whole = s.stack(back, ...headline(s, "Diff", "Write"), minus, plus, nodes);
    return s.bursts(s.screen(whole, breakup(t.frames, 4)), [s.printed(whole, LARGE)], [t.f(12)], 3);
  },
};

// --------------------------------------------------------------------------- bar 9: Generate it.

const TILE = 330;
const TILE_GAP = 32;
const TILES_TOP = 380;

/** A program writes the file, and writes it again: a sheet of variants, and then nothing else. */
export const generate: Shot = {
  name: "generate",
  sixteenths: 16,
  build(s, t) {
    const over = t.f(12);
    const rolls = t.every(1, 2, 12);
    const step = count(rolls);

    // Every roll moves the light on, so each tile shows a different piece of it.
    const { light } = field(s, 190, 23, step.mul(3.7).add(frame.mul(0.03)));
    const masks: Ref[] = [];
    const drawn: Ref[] = [];
    for (let i = 0; i < 10; i += 1) {
      const cx = M + (i % 5) * (TILE + TILE_GAP) + TILE / 2;
      const cy = TILES_TOP + Math.floor(i / 5) * (TILE + 20) + TILE / 2;
      // A tile is filled two frames after it lands.
      const shown = when(`frame >= ${4 + i * 2}`);
      const pose = {
        data: FORMS[(i * 3 + 1) % FORMS.length] ?? "",
        position: [cx, cy] as const,
        scale: vec(random(i, step).mul(0.16).add(0.36), random(i, step).mul(0.16).add(0.36)),
        rotation: random(i + 40, step).mul(360),
        opacity: shown,
      };
      masks.push(s.add({ type: "path", params: { ...pose, fill_paint: WHITE } }));
      drawn.push(
        s.show(
          s.frame(cx - TILE / 2, cy - TILE / 2, TILE, TILE, "#4a4a4a", 2),
          when(`frame >= ${2 + i * 2}`),
        ),
        s.line(pose.data, WHITE, 4, pose),
        s.show(
          s.label(
            `${String(417 + i * 263).padStart(4, "0")}.json`,
            cx - TILE / 2 + 14,
            cy - TILE / 2 + 30,
            DIM,
            18,
          ),
          when(`frame >= ${2 + i * 2}`),
        ),
      );
    }
    const sheet = s.stack(s.masked(s.bg(CLEAR), light, s.stack(...masks)), ...drawn);
    const counter = s.label(
      words(
        [0, ...rolls],
        [
          "",
          ...rolls.map(
            (_, i) => `for (const seed of seeds)   // ${String(417 + i * 1009).padStart(4, "0")}`,
          ),
        ],
      ),
      M,
      352,
      DIM,
      26,
    );

    // On the last beat one of them takes the whole frame, nearer and in bigger pixels on each sixteenth.
    const takes = [over, ...t.every(1, 13, 16)];
    const one = picture(s, {
      cx: W / 2,
      cy: H / 2,
      form: FORMS[3] ?? "",
      scale: steps(takes, [1.6, 2.2, 3, 4.2]),
      rotation: steps(takes, [0, 30, 60, 90]),
      seed: 23,
      flow: 0.05,
      echoes: 8,
    });
    const sheeted = s.screen(
      s.stack(s.bg(BLACK), sheet, counter, ...headline(s, "Generate", "Diff")),
      {
        split: pulse(rolls, 3, 7),
        seed: stepped(2),
      },
    );
    const flood = s.screen(s.stack(s.bg(BLACK), one), {
      ...breakup(t.frames, 4),
      crush: steps(takes, [0, 24, 48, 96]),
      split: 8,
      scan: 0.1,
    });
    return s.pick(when(`frame >= ${over}`), sheeted, flood);
  },
};

// --------------------------------------------------------------------------- bar 10: Render it.

/** The picture comes out of its own text, and stays. */
export const render: Shot = {
  name: "render",
  sixteenths: 16,
  build(s, t) {
    const subject = finished(s, t);
    const resolve = t.f(12);
    const printed = s.pick(
      count([t.f(4), t.f(8), t.f(9), resolve]),
      s.cells(subject, { size: LARGE, dots: 1 }),
      s.cells(subject, {
        size: MEDIUM,
        offset: s.at('"type":"glow"', PX - 240, PY - 140, MEDIUM),
        scroll: CLIMB,
      }),
      s.cells(subject, {
        size: SMALL,
        offset: s.at('"type":"glow"', PX - 300, PY - 200, SMALL),
        scroll: CLIMB,
      }),
      s.cells(subject, { size: SMALL, dots: 1 }),
      subject,
    );
    // It stutters until it resolves, then runs on every frame.
    const held = s.retime(printed, when(`frame < ${resolve}`, stepped(2), frame));
    const back = s.screen(s.stack(s.bg(BLACK), held), {
      block: [192, 54],
      mosh: when(`frame >= ${t.f(9)} && frame < ${resolve}`, 0.22, 0),
      split: when(`frame < ${resolve}`, 5, 0),
      scan: when(`frame < ${resolve}`, 0.12, 0),
      seed: stepped(2),
    });
    // A pulse runs down the graph to its output, which stays lit once the picture is whole.
    const reach = (node: number): number => t.f(node * 2);
    const nodes = graph(s, {
      lit: (node) =>
        node === 6
          ? `frame >= ${resolve}`
          : `frame >= ${reach(node)} && frame < ${reach(node) + 6}`,
    });
    const readout = s.text(
      "1920 × 1080   60 fps   motion_blur 200°",
      tween(M - 60, M, resolve + 4, 12, ease.outExpo),
      372,
      30,
      {
        family: MONO,
        color: DIM,
        params: { opacity: tween(0, 1, resolve + 4, 8) },
      },
    );
    // The headline and the graph drop away and leave the picture to the shots that follow.
    const leaving = s.show(
      s.move(s.stack(...headline(s, "Render", "Generate"), nodes, readout), {
        y: tween(0, 500, t.frames - 10, 10, ease.inCubic),
        blur: 180,
      }),
      tween(1, 0, t.frames - 6, 6),
    );
    return s.screen(s.stack(back, leaving), { invert: windows([[resolve, resolve + 2, 1]]) });
  },
};
