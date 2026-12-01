import {
  concat,
  ease,
  frame,
  min,
  nodes as n,
  sin,
  tween,
  vec2,
  when,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-sdk";

import { render, stack, type Drawing, type Raster } from "../lib/draw.js";
import {
  CRATE,
  PILE,
  SHELF,
  STACKS,
  countedX,
  pilePose,
  rankedX,
  shelfX,
  spread,
} from "../layout.js";
import { INPUT, RANKED, TALLY, WINNERS, before } from "../puzzle.js";
import { MONO, OUTLINE, WHITE, faces } from "../theme.js";
import {
  HOP,
  LOCK,
  PILE as PILE_TIMING,
  RERANK,
  SHELF as SHELF_TIMING,
  hops,
  lands,
  piled,
  shelved,
} from "../timing.js";

const S = CRATE.size;
const HALF = S / 2;
const [DX, DY] = CRATE.depth;
/** Darker ultramarine for the shelf and the floor. */
const PLANK: HexColor = "#1F33A6";

const path = (data: string) => n.path_2d({ data });
const fill = (geometry: ReturnType<typeof path>, paint: HexColor): Drawing =>
  n.fill_2d({ geometry, paint });
const stroke = (geometry: ReturnType<typeof path>, paint: HexColor, width: number): Drawing =>
  n.stroke_2d({ geometry, paint, width, cap: "round", join: "round" });

const TOP = `M ${-HALF} ${-S} L ${HALF} ${-S} L ${HALF + DX} ${-S + DY} L ${-HALF + DX} ${-S + DY} Z`;
const SIDE = `M ${HALF} ${-S} L ${HALF + DX} ${-S + DY} L ${HALF + DX} ${DY} L ${HALF} 0 Z`;
const SILHOUETTE = `M ${-HALF} 0 L ${-HALF} ${-S} L ${-HALF + DX} ${-S + DY} L ${HALF + DX} ${-S + DY} L ${HALF + DX} ${DY} L ${HALF} 0 Z`;
const EDGES = `M ${-HALF} ${-S} L ${HALF} ${-S} L ${HALF + DX} ${-S + DY} M ${HALF} ${-S} L ${HALF} 0`;

/** One crate drawn around the middle of its front face's bottom edge, its ID on the front. */
function crate(id: number): Drawing[] {
  const tones = faces(id);
  const inset = 9;
  return [
    fill(path(TOP), tones.top),
    fill(path(SIDE), tones.side),
    n.fill_2d({
      geometry: n.shape_2d({ position: [-HALF, -S], width: S, height: S }),
      paint: tones.front,
    }),
    n.stroke_2d({
      geometry: n.shape_2d({
        position: [-HALF + inset, -S + inset],
        width: S - inset * 2,
        height: S - inset * 2,
        border_radius: 3,
      }),
      paint: tones.side,
      width: 4,
    }),
    stroke(path(SILHOUETTE), OUTLINE, 4),
    stroke(path(EDGES), OUTLINE, 3),
    n.fill_2d({
      geometry: n.text_2d({
        content: String(id),
        font_family: MONO,
        font_weight: 700,
        font_size: CRATE.label,
        alignment_horizontal: "center",
        alignment_vertical: "middle",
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

/** Where a stack stands: in ID order while counted, then sliding into rank. */
function stackX(id: number): Expr<number> {
  const at = RERANK.at + RANKED.indexOf(id) * RERANK.stagger;
  return tween(0, rankedX(id) - countedX(id), at, RERANK.frames, ease.inOutCubic).add(countedX(id));
}

/** Once ranked, a winning stack bounces crate by crate and a losing one drops out of frame. */
function settle(id: number, level: number): Expr<number> {
  const at = LOCK + level * 2;
  return won(id) ? arc(28, at, 16) : tween(0, 760, at, 28, ease.inCubic);
}

/** A squash that springs back to 1 from `at`, and 1 before it. */
const squash = (from: number, at: number): Expr<number> =>
  when(frame.gte(at), tween(from, 1, at, 12, ease.outBack), 1);

/**
 * Crate `i`: it falls into the pile during the intro, flies onto the shelf as the intro clears,
 * hops onto its stack and squashes each time it lands.
 */
function placed(id: number, i: number): Drawing {
  const pose = pilePose(i);
  const level = before(id, i);
  const fall = piled(i);
  const heaped = fall + PILE_TIMING.drop;
  const fly = shelved(i);
  const hop = hops(i);
  const land = lands(i);
  const shelving = tween(0, 1, fly, SHELF_TIMING.flight, ease.inOutCubic);
  const hopping = tween(0, 1, hop, HOP.flight, ease.inOutSine);
  const x = shelving
    .mul(shelfX(i) - pose.x)
    .add(pose.x)
    .mul(hopping.mul(-1).add(1))
    .add(hopping.mul(stackX(id)));
  const y = tween(-140, pose.y, fall, PILE_TIMING.drop, ease.inQuad)
    .add(shelving.mul(SHELF.y - pose.y))
    .add(arc(90, fly, SHELF_TIMING.flight))
    .add(tween(0, STACKS.base - level * S - SHELF.y, hop, HOP.flight, ease.inQuad))
    .add(arc(120, hop, HOP.flight))
    .add(settle(id, level));
  const size = tween(PILE.scale, SHELF.scale, fly, SHELF_TIMING.flight, ease.inOutCubic).add(
    tween(0, 1 - SHELF.scale, hop, HOP.flight, ease.inOutSine),
  );
  const landed = frame.gte(land);
  const sway = sin(frame.mul(0.05).add(spread(i, 9) * 6.28)).mul(tween(1.5, 0, fly, 12));
  return n.merge_2d({
    drawings: crate(id),
    position: vec2(x, y),
    rotation: tween(pose.rotation, 0, fly, SHELF_TIMING.flight, ease.inOutCubic).add(sway),
    scale: vec2(
      size.mul(when(landed, squash(1.14, land), squash(1.14, heaped))),
      size.mul(when(landed, squash(0.8, land), squash(0.8, heaped))),
    ),
  });
}

/** Four puffs of dust kicked out from under a crate `half` wide landing at (`x`, `y`) on `at`. */
function puffs(x: number, y: number, at: number, half: number): Drawing[] {
  const shown = when(frame.gte(at), tween(0.75, 0, at, 18, ease.outCubic), 0);
  return [-1, -0.6, 0.6, 1].map((side) => {
    const size = tween(8, 22 - Math.abs(side) * 6, at, 18, ease.outCubic);
    return n.fill_2d({
      geometry: n.shape_2d({
        geometry_kind: "ellipse",
        width: size,
        height: size,
        position: vec2(
          tween(x + side * (half + 4), x + side * (half + 40), at, 18, ease.outCubic).sub(
            size.mul(0.5),
          ),
          tween(y - 4, y - 18 + Math.abs(side) * 6, at, 18, ease.outCubic).sub(size.mul(0.5)),
        ),
      }),
      paint: WHITE,
      opacity: shown,
    });
  });
}

/** Dust from every landing: into the pile during the intro, then onto the stacks. */
function landings(): Drawing[] {
  return INPUT.flatMap((id, i) => {
    const pose = pilePose(i);
    return [
      ...puffs(pose.x, pose.y, piled(i) + PILE_TIMING.drop, HALF * PILE.scale),
      ...puffs(countedX(id), STACKS.base - before(id, i) * S, lands(i), HALF),
    ];
  });
}

/** The shelf under the input and the floor under the stacks. */
function planks(): Drawing[] {
  const left = shelfX(0) - 60;
  const span = shelfX(INPUT.length - 1) + 60 - left;
  const floor = (TALLY.length - 1) * 230 + S + 120;
  return [
    n.fill_2d({
      geometry: n.shape_2d({
        position: [left, SHELF.y + 3],
        width: span,
        height: 6,
        border_radius: 3,
      }),
      paint: PLANK,
      opacity: tween(0, 1, shelved(INPUT.length - 1) + SHELF_TIMING.flight - 8, 10).sub(
        tween(0, 1, lands(INPUT.length - 1), 12),
      ),
    }),
    n.fill_2d({
      geometry: n.shape_2d({
        position: [(1920 - floor) / 2, STACKS.base + 3],
        width: floor,
        height: 6,
        border_radius: 3,
      }),
      paint: PLANK,
      opacity: tween(0, 1, HOP.first, 10).sub(tween(0, 1, LOCK + 8, 12)),
    }),
  ];
}

/** Each stack's running count riding on top of it. */
function count(id: number): Raster {
  const landings = INPUT.flatMap((other, i) => (other === id ? [lands(i)] : []));
  const total = landings
    .map((at) => when(frame.gte(at), 1, 0))
    .reduce((sum, value) => sum.add(value));
  const height = landings
    .map((at) => tween(0, S, at, 12, ease.outBack))
    .reduce((sum, value) => sum.add(value));
  const top = landings.length - 1;
  return n.text({
    content: concat("×", total),
    font_family: MONO,
    font_weight: 600,
    font_size: 32,
    color: WHITE,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: vec2(
      stackX(id).add(DX / 2),
      height
        .mul(-1)
        .add(STACKS.base + DY - 34)
        .add(settle(id, top)),
    ),
    opacity: min(total, 1).mul(won(id) ? 1 : tween(1, 0, LOCK, 10)),
  });
}

/** The input on its shelf, read one crate at a time into a stack per ID. */
export function crates(): Raster {
  return stack(
    render(...planks(), ...landings(), ...INPUT.map((id, i) => placed(id, i))),
    ...TALLY.map((entry) => count(entry.id)),
  );
}
