import { expressions as e, nodes as n, type Expr } from "@lumiscia/lumen-shared";

import {
  ball,
  during,
  group,
  matt,
  pick,
  pulse,
  spread,
  sum,
  type Material,
  type Scene,
} from "../lib/nodes.js";
import { ground, hillHeight } from "../layout.js";
import { SQUARES, TREES, corners, type Cell } from "../puzzle.js";
import { GOLD, NEEDLES, RED, TRUNK, WHITE } from "../theme.js";
import { CORNER_HOP, CUE, DROP, FRAMES, counted, drops } from "../timing.js";

/** The height the trees drop from, out of e.frame. */
const SKYWARD = 11;
const PUFF = 34;

/** The order the trees land in, so they don't fill the map row by row. */
const ORDER = [4, 0, 8, 2, 6, 5, 1, 3, 7];
const landing = (i: number): number => drops(ORDER.indexOf(i), TREES.length) + DROP.frames;

/** A turned solid whose profile, in world units, runs up from its foot. */
const turned = (
  profile: readonly (readonly [number, number])[],
  segments: number,
  material: Material,
): Scene =>
  n.lathe_3d({
    geometry: n.path_2d({
      data: `M ${profile.map(([x, y]) => `${(x * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`).join(" L ")}`,
    }),
    segments,
    material,
  });

const star = (): Scene => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 17 : 7.5;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  });
  return n.extrude_3d({
    geometry: n.path_2d({ data: `M ${points.join(" L ")} Z` }),
    depth: 0.07,
    bevel_size: 0.02,
    bevel_segments: 1,
    material: matt(GOLD, 0.55),
  });
};

/** A christmas tree standing on the origin: skirts of needles edged with snow, baubles and a star. */
function tree(i: number): Scene {
  const tiers = spread(i, 1) < 0.45 ? 3 : 4;
  const width = 0.4 + spread(i, 2) * 0.12;
  const height = 1.12 + spread(i, 3) * 0.5;
  const needles = matt(pick(NEEDLES, spread(i, 4)), 0.25);
  const snow = n.material_3d({
    color: WHITE,
    roughness: 1,
    emissive: 0.1,
    cast_shadows: false,
  });
  const pitch = (height * 0.82) / tiers;
  const baseOf = (t: number): number => 0.14 + t * pitch * 0.96;
  const topOf = (t: number): number => baseOf(t) + pitch * 1.45;
  const parts: Scene[] = [];
  for (let t = 0; t < tiers; t++) {
    const base = baseOf(t);
    const r = width * (1 - (t / tiers) * 0.72);
    const top = topOf(t);
    const tilt = [(spread(i * 9 + t, 5) - 0.5) * 9, spread(i * 9 + t, 6) * 360, 0] as const;
    parts.push(
      n.merge_3d({
        rotation: tilt,
        objects: [
          turned(
            [
              [0, base + 0.05],
              [r, base],
              [r * 0.97, base + 0.05],
              [r * 0.5, base + pitch * 0.62],
              [0.015, top],
            ],
            22,
            needles,
          ),
          // A ragged dusting over the skirt's shoulder, on one side more than the other.
          n.merge_3d({
            position: [0.012, 0.018, 0.008],
            objects: [
              turned(
                [
                  [r * 0.62, base + pitch * 0.47],
                  [r * 0.5, base + pitch * 0.65],
                  [0.02, top + 0.01],
                ],
                22,
                snow,
              ),
            ],
          }),
        ],
      }),
    );
    const count = 3 + (t === 0 ? 2 : 0);
    for (let b = 0; b < count && t < tiers - 1; b++) {
      const a = ((b + spread(i * 7 + t, 7)) / count) * Math.PI * 2;
      const seed = i * 31 + t * 5 + b;
      parts.push(
        n.merge_3d({
          position: [Math.cos(a) * r * 0.93, base + 0.055, Math.sin(a) * r * 0.93],
          scale: [0.105, 0.105, 0.105],
          objects: [ball(matt(spread(seed, 8) < 0.55 ? RED : GOLD, 0.35))],
        }),
      );
    }
  }
  return group(
    turned(
      [
        [0.085, 0],
        [0.075, 0.3],
      ],
      10,
      matt(TRUNK),
    ),
    ...parts,
    n.merge_3d({
      position: [0, topOf(tiers - 1) + 0.04, 0],
      rotation: [-22, (spread(i, 9) - 0.5) * 30, 0],
      objects: [star()],
    }),
  );
}

const same = (a: Cell, b: Cell): boolean => a.row === b.row && a.column === b.column;

/** The frames a tree hops on: the wave over the map, the example's corners, and each square it closes. */
function hops(cell: Cell): Expr<number> {
  const wave = pulse(CUE.map + 12 + (cell.row + cell.column) * 7, 10, 22).mul(0.3);
  const first = SQUARES[0];
  const corner = first ? corners(first).findIndex((c) => same(c, cell)) : -1;
  const shown =
    corner < 0
      ? []
      : [pulse(CORNER_HOP.at + corner * CORNER_HOP.step, 10, CORNER_HOP.frames - 10).mul(0.55)];
  const closed = SQUARES.flatMap((square, k) =>
    corners(square).some((c) => same(c, cell)) ? [pulse(counted(k), 7, 16).mul(0.2)] : [],
  );
  return sum([wave, ...shown, ...closed]);
}

/** A tree dropping into its place, squashing as it lands, then swaying. */
function planted(cell: Cell, i: number): Scene {
  const [x, z] = ground(cell);
  const land = landing(i);
  const lean = [(spread(i, 11) - 0.5) * 7, (spread(i, 12) - 0.5) * 15] as const;
  const squash = e.when(e.frame.gte(land), e.tween(0.62, 1, land, 34, "out_elastic"), 1.08);
  const wide = squash.mul(-0.6).add(1.6);
  const sway = e.sin(e.frame.mul(0.045).add(spread(i, 13) * 6.28)).mul(1.4);
  const size = 0.86 + spread(i, 14) * 0.24;
  return during(
    land - DROP.frames,
    FRAMES,
    n.merge_3d({
      position: e.vec3(
        x,
        e.tween(SKYWARD, 0, land - DROP.frames, DROP.frames, "in_quad").add(hops(cell)),
        z,
      ),
      rotation: e.vec3(lean[0], 0, sway.add(lean[1])),
      scale: e.vec3(wide.mul(size), squash.mul(size), wide.mul(size)),
      objects: [n.merge_3d({ rotation: [0, spread(i, 15) * 40 - 20, 0], objects: [tree(i)] })],
    }),
  );
}

/** Snow kicked out from under a landing tree. */
function puff(cell: Cell, i: number): Scene {
  const [x, z] = ground(cell);
  const land = landing(i);
  const out = e.tween(0, 1, land, PUFF, "out_cubic");
  const gone = e.tween(1, 0, land + 8, PUFF - 8, "in_quad");
  return during(
    land,
    land + PUFF,
    ...Array.from({ length: 12 }, (_, k) => {
      const a = ((k + spread(i * 20 + k, 16)) / 12) * Math.PI * 2;
      const reach = 0.45 + spread(i * 20 + k, 17) * 0.55;
      const size = gone.mul(0.08 + spread(i * 20 + k, 18) * 0.1);
      const u = out.mul(reach).add(0.25);
      const up = 0.5 + spread(i * 20 + k, 19) * 0.7;
      return n.merge_3d({
        position: e.vec3(
          u.mul(Math.cos(a)).add(x),
          out
            .mul(out.mul(-1).add(1))
            .mul(4 * up * 0.6)
            .add(0.05),
          u.mul(Math.sin(a)).add(z),
        ),
        scale: e.vec3(size, size, size),
        objects: [ball(matt(WHITE, 0.35))],
      });
    }),
  );
}

export const trees = (): Scene => group(...TREES.map(planted), ...TREES.map(puff));

/** A wood along the crest of the snowfield and down its sides. */
export function wood(): Scene {
  const shapes = [21, 22, 23].map((seed) => {
    const white = matt(WHITE, 0.25);
    return group(
      turned(
        [
          [0.07, 0],
          [0.07, 0.3],
        ],
        6,
        matt(TRUNK),
      ),
      ...[0, 1, 2].map((t) => {
        const r = 0.46 * (1 - t * 0.27) * (0.9 + spread(seed + t, 1) * 0.2);
        const base = 0.15 + t * 0.4;
        return turned(
          [
            [0, base],
            [r, base],
            [0.01, base + 0.68],
          ],
          10,
          white,
        );
      }),
    );
  });
  const spots = Array.from({ length: 44 }, (_, i) => {
    const u = spread(i, 31) * 2 - 1;
    const size = 0.42 + spread(i, 32) * 0.4;
    const [x, z] = [u * 7.4, -6.3 - spread(i, 33) * 2.3 + u * u * 1.4];
    return {
      position: [x, hillHeight(x, z) - 0.05, z] as const,
      rotation: [0, spread(i, 34) * 360, (spread(i, 35) - 0.5) * 12] as const,
      scale: [size, size * (0.9 + spread(i, 36) * 0.4), size] as const,
      tint: pick(NEEDLES, spread(i, 37)),
    };
  }).filter(({ position }) => Math.abs(position[0]) < 5.5);
  return group(
    ...shapes.map((scene, s) =>
      n.instance_3d({
        copies: spots.filter((_, i) => i % shapes.length === s),
        scene,
      }),
    ),
  );
}
