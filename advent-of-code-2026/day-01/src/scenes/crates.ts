import {
  concat,
  ease,
  frame,
  lerp,
  min,
  nodes as n,
  sin,
  tween,
  vec2,
  when,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-sdk";

import {
  during,
  pathData,
  render,
  spread,
  stack,
  type Drawing,
  type Point,
  type Raster,
} from "../lib/draw.js";
import {
  CRATE,
  PILE,
  SHELF,
  STACKS,
  countedX,
  pilePose,
  rankedX,
  shelfX,
  slotX,
  stackY,
} from "../layout.js";
import { IDS, INPUT, RANKED, WINNERS, before, countOf } from "../puzzle.js";
import { NUMBER_STYLE, OUTLINE, WHITE, faces } from "../theme.js";
import {
  FALL,
  HOP,
  LAST_LANDING,
  LOCK,
  RERANK,
  SHELVE,
  falls,
  hops,
  lands,
  shelves,
} from "../timing.js";

const S = CRATE.size;
const HALF = S / 2;
const [DX, DY] = CRATE.depth;
/** Darker ultramarine for the shelf and the floor. */
const PLANK: HexColor = "#1F33A6";
/** How far a losing stack drops, enough to clear the frame. */
const DROP = 760;
/** Frames a puff of dust lasts. */
const PUFF = 18;

const shape = (points: Point[], closed = true) => n.path_2d({ data: pathData(points, closed) });
const TOP = shape([
  [-HALF, -S],
  [HALF, -S],
  [HALF + DX, -S + DY],
  [-HALF + DX, -S + DY],
]);
const SIDE = shape([
  [HALF, -S],
  [HALF + DX, -S + DY],
  [HALF + DX, DY],
  [HALF, 0],
]);
const SILHOUETTE = shape([
  [-HALF, 0],
  [-HALF, -S],
  [-HALF + DX, -S + DY],
  [HALF + DX, -S + DY],
  [HALF + DX, DY],
  [HALF, 0],
]);
const RIDGE = shape(
  [
    [-HALF, -S],
    [HALF, -S],
    [HALF + DX, -S + DY],
  ],
  false,
);
const CORNER = shape(
  [
    [HALF, -S],
    [HALF, 0],
  ],
  false,
);
const INSET = 9;
const FRONT = n.shape_2d({ position: [-HALF, -S], width: S, height: S });
const PANEL = n.shape_2d({
  position: [-HALF + INSET, -S + INSET],
  width: S - INSET * 2,
  height: S - INSET * 2,
  border_radius: 3,
});

const outline = (geometry: ReturnType<typeof shape>, width: number): Drawing =>
  n.stroke_2d({ geometry, paint: OUTLINE, width, cap: "round", join: "round" });

/** One crate drawn around the middle of its front face's bottom edge, its ID on the front. */
function crate(id: number): Drawing[] {
  const tones = faces(id);
  return [
    n.fill_2d({ geometry: TOP, paint: tones.top }),
    n.fill_2d({ geometry: SIDE, paint: tones.side }),
    n.fill_2d({ geometry: FRONT, paint: tones.front }),
    n.stroke_2d({ geometry: PANEL, paint: tones.side, width: 4 }),
    outline(SILHOUETTE, 4),
    outline(RIDGE, 3),
    outline(CORNER, 3),
    n.fill_2d({
      geometry: n.text_2d({
        ...NUMBER_STYLE,
        content: String(id),
        font_weight: 700,
        font_size: CRATE.label,
        position: [0, -HALF],
      }),
      paint: OUTLINE,
    }),
  ];
}

/** A rise and fall of `height` pixels over `frames` from `at`, 0 either side. */
const arc = (height: number, at: number, frames: number): Expr<number> =>
  tween(0, -height, at, frames / 2, ease.outQuad).add(
    tween(0, height, at + frames / 2, frames / 2, ease.inQuad),
  );

const won = (id: number): boolean => WINNERS.includes(id);

/** How many crates already stand on crate `i`'s stack when it lands: those of its ID to its right. */
const below = (id: number, i: number): number => countOf(id) - before(id, i) - 1;

/** Where a stack stands: in ID order while counted, then sliding into rank. */
const stackX = (id: number): Expr<number> =>
  tween(
    countedX(id),
    rankedX(id),
    RERANK.at + RANKED.indexOf(id) * RERANK.stagger,
    RERANK.frames,
    ease.inOutCubic,
  );

/** Once ranked, a winning stack bounces crate by crate and a losing one drops out of frame. */
function settle(id: number, level: number): Expr<number> {
  const at = LOCK + level * 2;
  return won(id) ? arc(28, at, 16) : tween(0, DROP, at, 28, ease.inCubic);
}

/** A squash that springs back to 1 from `at`, and 1 either side of it. */
const squash = (from: number, at: number): Expr<number> =>
  when(frame.gte(at), tween(from, 1, at, 12, ease.outBack), 1);

/**
 * Crate `i`: it falls into the pile during the intro, flies onto the shelf as the intro clears,
 * hops onto its stack and squashes each time it lands.
 */
function placed(id: number, i: number): Drawing {
  const pose = pilePose(i);
  const level = below(id, i);
  const heaped = falls(i) + FALL.drop;
  const fly = shelves(i);
  const hop = hops(i);
  const shelving = tween(0, 1, fly, SHELVE.flight, ease.inOutCubic);
  const hopping = tween(0, 1, hop, HOP.flight, ease.inOutSine);
  const y = tween(-140, pose.y, falls(i), FALL.drop, ease.inQuad)
    .add(shelving.mul(SHELF.y - pose.y))
    .add(arc(90, fly, SHELVE.flight))
    .add(tween(0, stackY(level) - SHELF.y, hop, HOP.flight, ease.inQuad))
    .add(arc(120, hop, HOP.flight))
    .add(settle(id, level));
  const size = tween(PILE.scale, SHELF.scale, fly, SHELVE.flight, ease.inOutCubic).add(
    tween(0, 1 - SHELF.scale, hop, HOP.flight, ease.inOutSine),
  );
  const landing = (from: number) => size.mul(squash(from, heaped)).mul(squash(from, lands(i)));
  const sway = sin(frame.mul(0.05).add(spread(i, 9) * 6.28)).mul(tween(1.5, 0, fly, 12));
  return n.merge_2d({
    drawings: crate(id),
    position: vec2(lerp(lerp(pose.x, shelfX(i), shelving), stackX(id), hopping), y),
    rotation: tween(pose.rotation, 0, fly, SHELVE.flight, ease.inOutCubic).add(sway),
    scale: vec2(landing(1.14), landing(0.8)),
  });
}

/** Four puffs of dust kicked out from under a crate `half` wide landing at (`x`, `y`) on `at`. */
function puffs(x: number, y: number, at: number, half: number): Drawing {
  const out = (from: number, to: number) => tween(from, to, at, PUFF, ease.outCubic);
  const opacity = out(0.75, 0);
  const puff = (side: number) => {
    const size = out(8, 22 - Math.abs(side) * 6);
    return n.fill_2d({
      geometry: n.shape_2d({
        geometry_kind: "ellipse",
        width: size,
        height: size,
        position: vec2(
          out(x + side * (half + 4), x + side * (half + 40)).sub(size.mul(0.5)),
          out(y - 4, y - 18 + Math.abs(side) * 6).sub(size.mul(0.5)),
        ),
      }),
      paint: WHITE,
      opacity,
    });
  };
  return during(at, at + PUFF, ...[-1, -0.6, 0.6, 1].map(puff));
}

/** Dust from every landing: into the pile during the intro, then onto the stacks. */
const landings = (): Drawing[] =>
  INPUT.flatMap((id, i) => {
    const pose = pilePose(i);
    return [
      puffs(pose.x, pose.y, falls(i) + FALL.drop, HALF * PILE.scale),
      puffs(countedX(id), stackY(below(id, i)), lands(i), HALF),
    ];
  });

/** A plank from `left` to `right` with its top at `y`. */
const plank = (left: number, right: number, y: number, opacity: Expr<number>): Drawing =>
  n.fill_2d({
    geometry: n.shape_2d({
      position: [left, y + 3],
      width: right - left,
      height: 6,
      border_radius: 3,
    }),
    paint: PLANK,
    opacity,
  });

/** The shelf under the input while it is read, and the floor under the stacks until the lock. */
function planks(): Drawing[] {
  const first = shelves(INPUT.length - 1) + SHELVE.flight - 8;
  const last = LAST_LANDING;
  return [
    during(
      first,
      last + 12,
      plank(
        shelfX(0) - 60,
        shelfX(INPUT.length - 1) + 60,
        SHELF.y,
        tween(0, 1, first, 10).sub(tween(0, 1, last, 12)),
      ),
    ),
    during(
      HOP.first,
      LOCK + 20,
      plank(
        slotX(0) - HALF - 60,
        slotX(IDS.length - 1) + HALF + 60,
        STACKS.base,
        tween(0, 1, HOP.first, 10).sub(tween(0, 1, LOCK + 8, 12)),
      ),
    ),
  ];
}

/** Each stack's running count riding on top of it. */
function count(id: number): Raster {
  const landings = INPUT.flatMap((other, i) => (other === id ? [lands(i)] : []));
  const sum = (values: Expr<number>[]) => values.reduce((total, value) => total.add(value));
  const total = sum(landings.map((at) => when(frame.gte(at), 1, 0)));
  const height = sum(landings.map((at) => tween(0, S, at, 12, ease.outBack)));
  return n.text({
    ...NUMBER_STYLE,
    content: concat("×", total),
    font_size: 32,
    color: WHITE,
    position: vec2(
      stackX(id).add(DX / 2),
      height
        .mul(-1)
        .add(STACKS.base + DY - 34)
        .add(settle(id, landings.length - 1)),
    ),
    opacity: min(total, 1).mul(won(id) ? 1 : tween(1, 0, LOCK, 10)),
  });
}

/** The input on its shelf, read one crate at a time into a stack per ID. */
export function crates(): Raster {
  const all = INPUT.map((id, i) => placed(id, i));
  // The pile fills in input order and the stacks from the end of it, so each draws its lowest
  // crates first; the order flips while every crate sits apart on the shelf.
  const ordered = n.switch_2d({
    selected_layer: when(frame.lt(HOP.first), 0, 1),
    drawings: [n.merge_2d({ drawings: all }), n.merge_2d({ drawings: [...all].reverse() })],
  });
  return stack(render(...planks(), ...landings(), ordered), ...IDS.map(count));
}
