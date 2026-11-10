import { ease, expr, tween } from "@lumiscia/lumen-shared";

import {
  BLACK,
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
  RIGHT,
  SANS,
  SERIF,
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
import { PX, PY, finished } from "./hero.js";
import type { Facts, Shot } from "./shots.js";
import { count, pulse, steps, type Clock } from "./track.js";

// How far the picture has come toward the camera by the end of the bar it has to itself.
const NEAR = 1.18;
const PUSH = 1.08;

// --------------------------------------------------------------------------- bar 11: the picture

/** The picture alone, large and clean, for the first time. */
export const hero: Shot = {
  name: "hero",
  sixteenths: 16,
  build(s, t) {
    const go = (from: number, to: number) => tween(from, to, 0, 14, ease.outExpo);
    const centred = s.move(finished(s, t), {
      pivot: [PX, PY],
      x: go(0, W / 2 - PX),
      scale: go(1, NEAR),
      blur: 180,
    });
    const pushed = s.move(centred, { scale: tween(1, PUSH, 0, t.frames) });
    const hits = t.hits(7).map((hit) => hit.frame);
    const mark = (text: string, at: number, baseline: number, params = {}): Ref =>
      s.show(s.label(text, M, baseline, DIM, 24, params), tween(0, 1, at, 8));
    return s.stack(
      s.bg(BLACK),
      s.punch(pushed, hits, 0.035),
      mark("media_output   1920 × 1080   60 fps", 14, 84),
      mark("motion_blur 200°", 18, 84, RIGHT),
      mark("frame", 22, 1020),
      s.show(
        s.label(expr<string>(`round(frame + ${t.start})`), M + 96, 1020, WHITE, 24),
        tween(0, 1, 22, 8),
      ),
    );
  },
};

// --------------------------------------------------------------------------- bar 12: the storm

// One row per sixteenth of the bar: how far in, how far round, which printing, and what breaks.
// Swapping a bright look for a dim one on every cut would flash, so the dim, printed looks come
// together, and after them the picture multiplies instead: many small copies keep any part of
// the frame about as bright from one cut to the next.
const STORM = [
  { zoom: 1.0, turn: 0, look: 0 },
  { zoom: 1.25, turn: 0, look: 0, tile: 2 },
  { zoom: 1.25, turn: 90, look: 1 },
  { zoom: 1.6, turn: 90, look: 2 },
  { zoom: 1.6, turn: -45, look: 3 },
  { zoom: 2.1, turn: 180, look: 4, tile: 2 },
  { zoom: 2.1, turn: 180, look: 2, roll: 0.3 },
  { zoom: 2.8, turn: 30, look: 1, tile: 3 },
  { zoom: 1.6, turn: 30, look: 0, tile: 2 },
  { zoom: 1.6, turn: -90, look: 0, tile: 3 },
  { zoom: 2.0, turn: 60, look: 0, tile: 4, crush: 24 },
  { zoom: 2.0, turn: 60, look: 0, tile: 5, melt: 0.5 },
  { zoom: 2.4, turn: 0, look: 0, tile: 6 },
  { zoom: 2.4, turn: 135, look: 0, tile: 8, crush: 40 },
  { zoom: 3.0, turn: 135, look: 0, tile: 10, melt: 0.6 },
  { zoom: 3.0, turn: 0, look: 0, tile: 12, bits: 1 },
] as const;

/** Over the drum roll the picture is cut on every sixteenth: nearer, turned, printed and broken. */
export const storm: Shot = {
  name: "storm",
  sixteenths: 16,
  build(s, t) {
    const cuts = t.every(1);
    const row = (pick: (step: (typeof STORM)[number]) => number) => steps(cuts, STORM.map(pick));
    const subject = s.move(finished(s, t), {
      pivot: [PX, PY],
      x: W / 2 - PX,
      scale: row((step) => step.zoom * NEAR * PUSH),
      rotate: row((step) => step.turn),
      blur: 180,
    });
    const looks = s.pick(
      row((step) => step.look),
      subject,
      s.cells(subject, { size: MEDIUM, offset: s.find('"type":"glow"'), gain: 1.4 }),
      s.cells(subject, { size: MEDIUM, dots: 1, gain: 1.4 }),
      s.cells(subject, { size: LARGE, offset: s.find('"type":"path"'), gain: 1.6 }),
      s.cells(subject, { size: SMALL, offset: s.find('"type":"merge"'), gain: 1.3 }),
    );
    const tiles = row((step) => ("tile" in step ? step.tile : 1));
    return s.screen(s.stack(s.bg(BLACK), looks), {
      tile: vec(tiles, tiles),
      melt: row((step) => ("melt" in step ? step.melt : 0)),
      bits: row((step) => ("bits" in step ? step.bits : 0)),
      crush: row((step) => ("crush" in step ? step.crush : 0)),
      roll: row((step) => ("roll" in step ? step.roll : 0)),
      split: pulse(cuts, 4, 12).add(4),
      scan: 0.08,
      seed: stepped(2),
    });
  },
};

// --------------------------------------------------------------------------- bars 13 to 15: on a GPU, in a browser, on a server

// Beside a headline the picture is smaller and further right, about (PLACE_X, PY).
const PLACE_SCALE = 0.84;
const PLACE_X = PX + 80;
const HALF = 400;
const HEAD = 220;

/**
 * The picture, carried over from the shot before in the same form and the same motion, with a
 * two-line headline and the trappings of one place it runs.
 */
function place(
  name: string,
  lines: readonly [string, string],
  dress: (s: Stage, subject: Ref, t: Clock) => readonly Ref[],
): Shot {
  return {
    name,
    sixteenths: 16,
    build(s, t) {
      const hits = t.hits(8, 1).map((hit) => hit.frame);
      const subject = s.punch(
        s.move(finished(s, t), { pivot: [PX, PY], scale: PLACE_SCALE, x: PLACE_X - PX }),
        hits,
        0.03,
        [PLACE_X, PY],
      );
      const head = s.slam(
        s.stack(
          s.text(lines[0], M, 470, HEAD, { weight: HEAVY }),
          s.text(lines[1], M, 700, HEAD, { weight: HEAVY }),
        ),
        0,
        { from: 1.16, pivot: [M, 600], blur: 0.2 },
      );
      const whole = s.stack(s.bg(BLACK), ...dress(s, subject, t), head);
      const snare = t.f(12);
      const broken = s.screen(whole, {
        split: pulse([snare], 4, 10),
        tear: pulse([snare], 3, 0.3),
        band: 14,
        slide: 220,
        seed: stepped(2),
      });
      return s.bursts(broken, [s.printed(whole, MEDIUM)], [snare], 3);
    },
  };
}

/** A line of small type that slides in under the headline. */
function note(s: Stage, text: string, row: number, at: number, color: Hex = DIM): Ref {
  return s.text(text, tween(M - 60, M, at, 12, ease.outExpo), 806 + row * 52, 36, {
    family: MONO,
    color,
    params: { opacity: tween(0, 1, at, 6) },
  });
}

export const gpu = place("gpu", ["On a", "GPU."], (s, subject) => [
  subject,
  // The box closes in on the picture, the way a tracker locks on.
  s.show(
    s.move(s.track(PLACE_X - HALF, PY - HALF, 2 * HALF, 2 * HALF, "wgpu   1920 × 1080   60 fps"), {
      pivot: [PLACE_X, PY],
      scale: tween(1.25, 1, 2, 12, ease.outExpo),
    }),
    tween(0, 1, 2, 5),
  ),
  note(s, "Vulkan   Metal   DirectX 12", 0, 8),
]);

export const browser = place("browser", ["In a", "browser."], (s, subject) => {
  const bar = 70;
  const side = 2 * HALF;
  const x = PLACE_X - HALF;
  const y = PY - HALF - bar;
  // The square around the picture grows a title bar and becomes a window.
  const grown = tween(0, 1, 0, 12, ease.outExpo);
  const chrome = s.show(
    s.stack(
      s.line(`M ${x} ${y + bar} L ${x + side} ${y + bar}`, "#6a6a6a", 2),
      s.disc(x + 38, y + 35, 16, "#6a6a6a"),
      s.disc(x + 66, y + 35, 16, "#6a6a6a"),
      s.disc(x + 94, y + 35, 16, "#6a6a6a"),
      s.frame(x + 140, y + 16, 460, 38, "#4a4a4a", 2, 19),
      s.label("localhost:5173", x + 162, y + 43, "#c8c8c8", 20),
    ),
    tween(0, 1, 4, 8),
  );
  return [
    s.masked(s.bg(CLEAR), subject, s.rect(x, y + bar, side, side, WHITE)),
    s.frame(
      x,
      grown.mul(-bar).add(y + bar),
      side,
      grown.mul(bar).add(side),
      "#6a6a6a",
      2,
      grown.mul(22),
    ),
    chrome,
    note(s, "WebGPU player", 0, 8),
  ];
});

export const server = place("server", ["On a", "server."], (s, subject, t) => {
  const side = 2 * HALF;
  const x = PLACE_X - HALF;
  const log = ["$ lumen-server", "POST /renders   202", "render 9f2c   done"];
  return [
    subject,
    s.frame(x, PY - HALF, side, side, "#6a6a6a", 2, 0),
    // The render's progress, under the frame it is filling.
    s.rect(x, PY + HALF + 16, side, 8, "#2e2e2e"),
    s.rect(x, PY + HALF + 16, tween(0, side, 4, t.f(12) - 4, ease.inOutCubic), 8, WHITE),
    ...log.map((line, i) => note(s, line, i, [4, t.f(4), t.f(12)][i] ?? 0, i === 0 ? WHITE : DIM)),
  ];
});

// --------------------------------------------------------------------------- bar 16: this video is film.json

/** Four words on the four hits that end the drums: what this video is, and how big. */
export function stomps(facts: Facts): Shot {
  const lines: readonly (readonly [string, string])[] = [
    ["This video is", SANS],
    ["film.json", MONO],
    [`${facts.kilobytes.toLocaleString("en-US")} KB`, MONO],
    ["one file.", SANS],
  ];
  return {
    name: "stomps",
    // The end card starts a sixteenth early, to be half way across on the bar line.
    sixteenths: 15,
    build(s, t) {
      const beats = t.every(4);
      const cards = lines.map(([text, family], i) => {
        const light = i % 2 === 0;
        const size = Math.min(500, fit(text, FULL, HEAVY, family));
        const { width } = measure(text, size, HEAVY, family);
        const card = s.stack(
          s.bg(light ? WHITE : BLACK),
          s.text(text, (W - width) / 2, H / 2 + 0.33 * size, size, {
            weight: HEAVY,
            family,
            color: light ? BLACK : WHITE,
          }),
        );
        return s.slam(card, beats[i] ?? 0, { from: 1.22, frames: 7, blur: 0.3 });
      });
      // Each word is torn once, half way through its beat.
      return s.screen(s.pick(count(beats.slice(1)), ...cards), {
        split: pulse(beats, 5, 12),
        tear: pulse(
          beats.map((at) => at + 10),
          2,
          0.25,
        ),
        band: 12,
        slide: 200,
        seed: stepped(2),
      });
    },
  };
}

// --------------------------------------------------------------------------- bars 17 to 20: Lumen

const SLANT = 300;

/**
 * `content` uncovered behind a slanted edge that crosses the frame from the left over `frames`
 * from `start`, with a line riding the edge. Whatever is under it shows until the edge has passed.
 */
function wipe(s: Stage, content: Ref, start: number, frames: number): Ref {
  const far = -(W + SLANT + 400);
  const x = tween(-40, W + SLANT + 40, start, frames, ease.inOutCubic);
  const cover = s.add({
    type: "path",
    params: {
      data: `M ${-SLANT} -40 L ${far} -40 L ${far} ${H + 40} L 0 ${H + 40} Z`,
      fill_paint: WHITE,
      position: vec(x, 0),
    },
  });
  const edge = s.line(`M ${-(SLANT + 10)} -40 L -10 ${H + 40}`, ORANGE, 8, { position: vec(x, 0) });
  return s.masked(s.bg(CLEAR), s.stack(content, edge), cover);
}

const WIPE = 10;

/** The name, as the melody comes in. */
export const end: Shot = {
  name: "end",
  sixteenths: 65,
  enter: WIPE,
  build(s, t) {
    const size = 300;
    const base = 600;
    const { width } = measure("Lumen", size, 400, SERIF);
    const rise = `${t.f(1) - 2} + glyph * 4`;
    const word = s.add({
      type: "text",
      params: {
        content: "Lumen",
        font_family: SERIF,
        font_size: size,
        color: BLACK,
        position: [(W - width) / 2, top(base, size)],
        glyph_offset: expr(
          `vec2(0, ${size * 0.5} * (1 - ease('out_expo', clamp((frame - (${rise})) / 36, 0, 1))))`,
        ),
        glyph_opacity: when(`frame >= ${rise}`),
        font_features: { liga: 0 },
      },
    });
    const small = (content: string, y: number, sizePx: number, color: Hex, at: number): Ref =>
      s.add({
        type: "text",
        params: {
          content,
          font_family: MONO,
          font_size: sizePx,
          color,
          position: vec(0, tween(y + 22, y, at, 30, ease.outExpo)),
          max_width: W,
          alignment_horizontal: "center",
          opacity: tween(0, 1, at, 24, ease.outCubic),
        },
      });
    const address = "github.com/lumiscia/lumen-oss";
    const linked = t.f(9);
    const half = measure(address, 30, 500, MONO).width / 2;
    const card = s.stack(
      s.bg(WHITE),
      word,
      small(address, 712, 30, BLACK, linked),
      // A cursor after the address, blinking on the beat.
      s.rect(W / 2 + half + 10, 716, 16, 30, BLACK, {
        opacity: when(`frame >= ${linked + 24} && mod(frame - ${linked}, 42) < 21`),
      }),
      small(
        "Every frame of this film is one JSON file, written with the Lumen SDK and rendered by Lumen.",
        962,
        24,
        "#00000099",
        t.f(17),
      ),
    );
    // The card drifts toward the camera until the film ends.
    return wipe(s, s.move(card, { scale: tween(1, 1.05, 0, t.frames, ease.outQuad) }), 0, WIPE);
  },
};
