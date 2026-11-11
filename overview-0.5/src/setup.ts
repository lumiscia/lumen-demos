import { ease, expr, frame, moves, tween, type NodeInput } from "@lumiscia/lumen-shared";

import {
  BLACK,
  DIM,
  FULL,
  H,
  HEAVY,
  LARGE,
  M,
  MEDIUM,
  MONO,
  ORANGE,
  RIGHT,
  SANS,
  SMALL,
  W,
  WHITE,
  fit,
  measure,
  stepped,
  top,
  vec,
  when,
  type Hex,
  type Ref,
  type Stage,
} from "./kit.js";
import { lamp, morph, picture } from "./picture.js";
import type { Shot } from "./shots.js";
import { count, pulse, steps, words } from "./track.js";

export const LEAD = "A video is";
export const THESIS = `${LEAD} a file.`;
const LEAD_SIZE = fit(LEAD, FULL);

// Baselines of the two lines of a poster: the sentence's start, and whatever ends it.
const B1 = 500;
const B2 = 800;

type Ink = NonNullable<NodeInput<"text">["params"]>["color"];

function lead(s: Stage, color: Hex): Ref {
  return s.text(LEAD, M, B1, LEAD_SIZE, { weight: HEAVY, color });
}

/**
 * The second line as a reel of file names, `names[i]` from `frames[i]`, each set as wide as the
 * frame so that the line jumps in size as it changes.
 */
function reel(
  s: Stage,
  names: readonly string[],
  frames: readonly number[],
  color: Ink,
  box?: Ink,
): Ref {
  const size = steps(
    frames,
    names.map((name) => Math.min(330, fit(name, FULL, HEAVY, MONO))),
  );
  return s.add({
    type: "text",
    params: {
      content: words(frames, names),
      font_family: MONO,
      font_weight: HEAVY,
      font_size: size,
      ...(color === undefined ? {} : { color }),
      position: vec(M, size.mul(-0.955).add(B2)),
      font_features: { liga: 0, calt: 0 },
      ...(box === undefined ? {} : { highlight: { paint: box, padding: [30, 6] } }),
    },
  });
}

// --------------------------------------------------------------------------- bar 0: A video is

/** The quiet bar before the drums: the sentence is typed a word a beat, and the cursor waits. */
export const preroll: Shot = {
  name: "preroll",
  sixteenths: 16,
  build(s, t) {
    const second = t.f(4);
    const third = t.f(8);
    const at = [
      4,
      8,
      second,
      second + 4,
      second + 8,
      second + 12,
      second + 16,
      third - 2,
      third,
      third + 4,
    ];
    // Set a little smaller than the poster's line, which leaves room for the cursor after it.
    const size = Math.floor(LEAD_SIZE * 0.9);
    const line = s.typed(LEAD, M, 540 + 0.355 * size, size, at, { weight: HEAVY, blink: 10 });
    const page = s.cells(lamp(s, 4, 0.5), {
      size: SMALL,
      offset: s.find(`"content":"${THESIS}"`),
      reveal: tween(0, 3400, 0, t.frames),
    });
    // The picture shudders harder as the bar runs out.
    const ticks = [second, third, t.f(12), t.f(13), t.f(14), t.f(15)];
    const whole = s.screen(s.stack(s.bg(BLACK), page, line.node, line.cursor), {
      tear: pulse(ticks, 3, 0.22),
      band: 10,
      slide: 170,
      split: pulse(ticks, 4, 9),
      scan: 0.08,
      seed: stepped(2),
    });
    return s.move(whole, {
      scale: moves(1, [
        { by: 0.03, start: 0, duration: t.frames },
        { by: 0.12, start: t.frames - 6, duration: 6, ease: ease.inExpo },
      ]),
    });
  },
};

// --------------------------------------------------------------------------- bar 1: a project file. an export bar.

const PROJECTS = [
  "launch_video.proj",
  "launch_video_v2.proj",
  "launch_video_FINAL.proj",
  "launch_video_FINAL_fixed_2.proj",
] as const;

/** The drums come in. The line's ending spins through project files and stalls as an export bar. */
export const drop: Shot = {
  name: "drop",
  sixteenths: 16,
  build(s, t) {
    const named = t.f(4);
    const half = t.f(8);

    const spins = t.every(1, 0, 4);
    const phrase = s.slam(
      s.text("a project file.", M, B2, fit("a project file.", FULL), {
        weight: HEAVY,
        color: BLACK,
      }),
      named,
      { from: 1.14, pivot: [M, B2] },
    );
    const first = s.slam(
      s.stack(
        s.bg(WHITE),
        lead(s, BLACK),
        s.show(
          s.stack(
            reel(s, PROJECTS, spins, BLACK),
            s.frame(M - 30, B2 - 250, FULL + 60, 320, BLACK, 5),
          ),
          when(`frame < ${named}`),
        ),
        s.show(phrase, when(`frame >= ${named}`)),
        s.label("~/Projects/launch", M, 150, BLACK, 34),
        s.label(words(spins, ["4.1 GB", "4.1 GB", "4.6 GB", "4.7 GB"]), M, 150, BLACK, 34, RIGHT),
      ),
      0,
      { from: 1.1, blur: 0.2 },
    );

    // The bar is the sentence's own line, and the words turn black where it has filled.
    const size = fit("an export bar.", FULL);
    const box = { x: M - 30, y: B2 - 0.8 * size, width: FULL + 60, height: 1.08 * size } as const;
    // It goes backwards as often as forwards.
    const stalls = [half, t.f(9), t.f(10), t.f(12), t.f(14), t.f(15)];
    const done = steps(stalls, [0.41, 0.49, 0.4, 0.47, 0.55, 0.46]);
    const bar = s.difference(
      s.stack(s.bg(BLACK), s.rect(box.x, box.y, done.mul(box.width), box.height, WHITE)),
      s.text("an export bar.", M, B2, size, { weight: HEAVY }),
    );
    const second = s.slam(
      s.stack(
        bar,
        s.frame(box.x, box.y, box.width, box.height, WHITE, 5),
        lead(s, WHITE),
        s.label(
          words(
            stalls,
            [
              "2 hours 11 minutes",
              "38 minutes",
              "6 hours 2 minutes",
              "1 hour 40 minutes",
              "12 minutes",
              "2 hours 11 minutes",
            ].map((left) => `${left} remaining`),
          ),
          M,
          1000,
          DIM,
          40,
        ),
        s.label(
          words(stalls, ["41%", "49%", "40%", "47%", "55%", "46%"]),
          M,
          1000,
          WHITE,
          56,
          RIGHT,
        ),
      ),
      half,
      { from: 1.1, blur: 0.2 },
    );

    const jolts = t
      .hits(6)
      .map((hit) => hit.frame)
      .filter((at) => at !== 0 && at !== named && at !== half);
    return s.screen(s.pick(when(`frame >= ${half}`), first, second), {
      tear: pulse(jolts, 3, 0.3),
      band: 16,
      slide: 240,
      split: pulse(jolts, 4, 9),
      seed: stepped(2),
    });
  },
};

// --------------------------------------------------------------------------- bar 2: final_v7.mp4

const FINALS = [
  "final.mp4",
  "final_v2.mp4",
  "final_FINAL.mp4",
  "final_v6_fix.mp4",
  "final_v7.mp4",
  "final_v7_REAL.mp4",
] as const;
const WALL = [
  "final_v7_REAL.mp4",
  "final_v7_REAL (1).mp4",
  "final_v8.mp4",
  "FINAL_final_v9.mp4",
  "final_v9_USE_THIS.mp4",
  "final_v10.mp4",
  "final_final_FINAL.mp4",
] as const;
const POINTER = "M 0 0 L 0 62 L 16 47 L 28 74 L 40 68 L 28 43 L 50 43 Z";

/** The ending spins through exports, a pointer picks one, and the copies bury the frame. */
export const final: Shot = {
  name: "final",
  sixteenths: 16,
  build(s, t) {
    const landed = t.f(4);
    const click = t.f(7);
    const again = t.f(9);
    const buried = t.f(12);
    const picked = `frame >= ${click}`;

    const name = reel(
      s,
      FINALS,
      [...t.every(1, 0, 5), t.f(11)],
      expr(`if(${picked}, #ffffff, #000000)`),
      expr(`if(${picked}, #000000, #ffffff)`),
    );
    const size = fit("final_v7.mp4", FULL, HEAVY, MONO);
    const target = [M + FULL * 0.62, B2 - size * 0.3] as const;
    const press = pulse([click, again], 5, 0.2).oneMinus().mul(3.4);
    const pointer = s.add({
      type: "path",
      params: {
        data: POINTER,
        fill_paint: BLACK,
        stroke_enabled: true,
        stroke_paint: WHITE,
        stroke_width: 3,
        scale: vec(press, press),
        position: vec(
          tween(W + 200, target[0], landed, 12, ease.outExpo),
          tween(40, target[1], landed, 12, ease.outExpo),
        ),
        motion_blur: 180,
        opacity: when(`frame >= ${landed} && frame < ${buried}`),
      },
    });
    const rings = [click, again].map((at) => {
      const wide = tween(80, 700, at, 14, ease.outCubic);
      return s.add({
        type: "shape",
        params: {
          geometry_kind: "ellipse",
          position: vec(wide.mul(-0.5).add(target[0]), wide.mul(-0.5).add(target[1])),
          width: wide,
          height: wide,
          fill_enabled: false,
          stroke_enabled: true,
          stroke_paint: BLACK,
          stroke_width: 8,
          opacity: when(`frame >= ${at}`, tween(1, 0, at, 14), 0),
        },
      });
    });

    const pitch = H / WALL.length;
    const wall = WALL.flatMap((copy, i) => {
      const shown = when(`frame >= ${buried + i * 3}`);
      return [
        s.rect(0, i * pitch, W, pitch + 1, BLACK, { opacity: shown }),
        s.text(copy, M - 30, i * pitch + pitch * 0.79, 150, {
          family: MONO,
          weight: HEAVY,
          params: { opacity: shown },
        }),
      ];
    });

    const jolts = [click, again, t.f(11)];
    const whole = s.screen(s.stack(s.bg(WHITE), lead(s, BLACK), name, ...rings, pointer, ...wall), {
      block: [240, 77],
      mosh: when(`frame >= ${buried + 3}`, 0.12, 0),
      melt: tween(0, 0.3, buried + 4, 14),
      tear: pulse(jolts, 3, 0.3),
      band: 16,
      slide: 240,
      split: pulse(jolts, 4, 9).add(when(`frame >= ${buried}`, 8, 0)),
      seed: stepped(4),
    });
    return s.zoom(whole, tween(0.25, 0, 0, 6, ease.outCubic));
  },
};

// --------------------------------------------------------------------------- bar 3: OR

/** One word, held clean, that then comes apart into the characters of the file. */
export const or: Shot = {
  name: "or",
  sixteenths: 16,
  build(s, t) {
    const size = 880;
    const base = 852;
    const { width } = measure("OR", size, 800);
    const left = (W - width) / 2;
    const word = s.add({
      type: "text",
      params: {
        content: "OR",
        font_family: SANS,
        font_weight: 800,
        font_size: size,
        color: WHITE,
        position: [left, top(base, size)],
        font_features: { liga: 0, dlig: 0 },
      },
    });
    // It lands hard and holds; on the last beat the shot dives into the stroke of the O, so that
    // the frame ends as a full page of the file.
    const dive = t.f(12);
    const stroke = [left + 0.115 * size, base - 0.355 * size] as const;
    const scale = moves(1.14, [
      { by: -0.14, start: 0, duration: 10, ease: ease.outExpo },
      { by: 0.06, start: 10, duration: dive - 10 },
      { by: 26, start: dive, duration: t.frames - dive, ease: ease.inExpo },
    ]);
    const flown = s.move(word, { pivot: stroke, scale, blur: 180 });
    const breaks = [t.f(7), t.f(9), dive];
    const printed = s.pick(
      count(breaks),
      flown,
      s.cells(flown, { size: LARGE, mono: 1 }),
      s.cells(flown, { size: MEDIUM, mono: 1 }),
      s.cells(flown, {
        size: SMALL,
        mono: 1,
        scroll: vec(0, expr<number>(`floor(max(0, frame - ${dive}) * 9)`)),
      }),
    );
    const landed = s.zoom(
      s.punch(printed, [t.f(2)], 0.03, [W / 2, H / 2]),
      tween(0.2, 0, 0, 6, ease.outCubic),
    );
    return s.screen(s.stack(s.bg(BLACK), landed), {
      block: [192, 54],
      mosh: pulse([t.f(9), dive], 3, 0.2),
      split: pulse(breaks, 4, 10),
      seed: stepped(2),
    });
  },
};

// --------------------------------------------------------------------------- bar 4: the file

/** Inside the file: its text runs past in the film's colours until one string of it is left. */
export const page: Shot = {
  name: "page",
  sixteenths: 16,
  build(s, t) {
    const light = s.stack(
      lamp(s, 4, 0.7),
      picture(s, {
        cx: W / 2,
        cy: H / 2,
        form: morph([3, 6, 2], 22, 8),
        scale: 2.3,
        rotation: frame.mul(1.6),
        echoes: 6,
        flow: 0.04,
      }),
    );
    const found = t.f(11);
    const alone = t.f(12);
    // The string sits on the grid, where the page prints the same characters.
    const fragment = `"content":"${THESIS}"`;
    const cell = SMALL * 0.6;
    const column = Math.round((W - fragment.length * cell) / 2 / cell);
    const row = 16;
    const x = column * cell;
    const y = row * SMALL;
    const views = [
      s.cells(light, {
        size: SMALL,
        offset: s.find('"type":"fractal_noise"'),
        scroll: vec(0, expr<number>("floor(frame * 14)")),
      }),
      s.cells(light, {
        size: LARGE,
        offset: s.find('"type":"path"'),
        scroll: vec(expr<number>("floor(frame * 38)"), 0),
        gain: 1.7,
      }),
      s.cells(light, {
        size: MEDIUM,
        offset: s.find('"type":"color_grade"'),
        scroll: vec(0, expr<number>("floor(frame * 24)")),
        gain: 1.3,
      }),
      s.cells(light, {
        size: SMALL,
        offset: s.at(fragment, x, y, SMALL),
        gain: 1.4,
        drop: tween(0, 1, alone, t.frames - alone - 4),
        seed: stepped(2),
      }),
    ];
    const cuts = [0, t.f(4), t.f(8), found];
    const mirrors = steps([0, t.f(8), t.f(9), found], [1, 2, 3, 1]);
    const jolts = t.hits(4).map((hit) => hit.frame);
    const back = s.screen(s.stack(s.bg(BLACK), s.pick(count(cuts.slice(1)), ...views)), {
      tile: vec(mirrors, mirrors),
      block: [192, 54],
      mosh: pulse([t.f(4), t.f(9)], 3, 0.25),
      melt: pulse([t.f(9)], 8, 0.5),
      split: pulse(jolts, 4, 10),
      scan: 0.1,
      seed: stepped(2),
    });

    const width = fragment.length * cell;
    const string = s.add({
      type: "text",
      params: {
        content: fragment,
        font_family: MONO,
        font_weight: 900,
        font_size: SMALL,
        line_height: SMALL,
        color: WHITE,
        position: [x, y],
        highlight: { paint: BLACK, padding: [10, 4] },
        font_features: { liga: 0, calt: 0 },
      },
    });
    const marks = s.track(x - 14, y - 8, width + 28, SMALL + 16, "text   params.content", ORANGE);
    const kept = s.show(
      s.move(s.stack(string, marks), {
        pivot: [x + width / 2, y + SMALL / 2],
        scale: tween(1, 2.5, alone, t.frames - alone, ease.inOutCubic),
        y: tween(0, H / 2 - y - SMALL / 2, alone, t.frames - alone, ease.inOutCubic),
      }),
      when(`frame >= ${found}`),
    );
    return s.stack(back, kept);
  },
};
