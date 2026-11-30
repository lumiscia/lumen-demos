import {
  abs,
  atan2,
  clamp,
  concat,
  cos,
  ease,
  floor,
  format,
  frame,
  hypot,
  instance,
  key,
  keyframes,
  max,
  mod,
  nodes as n,
  sin,
  tween,
  vec3,
  when,
  type Expr,
} from "@lumiscia/lumen-sdk";

import { finishedStages } from "../components/finished.js";
import { black, pick, stack, type Layer } from "../components/layers.js";
import { move, slam, snaps, whipped } from "../components/motion.js";
import { stages } from "../components/picture.js";
import { screen } from "../components/screen.js";
import { draw, rect, stroked } from "../components/draw.js";
import { FOV, orbit, reach, type Scene } from "../components/stage.js";
import { label, text } from "../components/text.js";
import { form } from "../lib/forms.js";
import { count, flag, pulse, stepped, words } from "../lib/signals.js";
import { BLACK, DIM, H, HEAVY, MARGIN, MONO, RIGHT, W, WHITE, type Hex } from "../theme.js";
import { beat, type Clock } from "../track.js";
import type { Shot } from "./shot.js";

interface Grid {
  readonly cols: number;
  readonly rows: number;
}

const KINDS = 5;
/** The wall the camera backs away from: enough tiles to fill the frame a hundred rows deep. */
const NEAR: Grid = { cols: 107, rows: 105 };
/** The grid of the wall that is a picture, which with its outlines is as many tiles as a scene may hold. */
const FAR: Grid = { cols: 317, rows: 310 };
/** A tile is a 16 × 9 frame; this is the distance from one to the next. */
const PITCH = [1.7, 0.96] as const;
const TILE = 1.6;
/** The heat ramp as five inks, one for each kind of tile once a tile is too small to be a picture. */
const INKS = ["#1b2a96", "#3f5bd6", "#7a4cd8", "#cf3fb4", "#ff8a3c"] as const;
/** How far the petals of the wall's picture reach, and its ring of ticks, in world units. */
const PETAL = 88;
const RING = PETAL * 1.64;
/** Tiles along the picture's rim, along each of its echoes, and in its ring. */
const RIM = 450;
const ECHO = 300;
const ECHOES = 4;
const TICKS = 80;
const TILES = FAR.cols * FAR.rows + RIM + ECHO * ECHOES + TICKS;
/** How far the hottest tile stands off the wall once the picture is a relief. */
const RELIEF = 44;
/** How far right of the frame's centre the far wall's picture sits, clear of the headline, in world units. */
const ASIDE = 118;

/** Rows of tiles the frame holds at each step, and what the readout counts them as. */
const ROWS = [1, Math.sqrt(10), 10, 32, 315] as const;
const COUNTS = ["1", "10", "100", "1,024", TILES.toLocaleString("en-US")];
/** The kind of the tile at the middle of the near wall, which is the film's own picture. */
const MIDDLE = (Math.floor(NEAR.rows / 2) * NEAR.cols + Math.floor(NEAR.cols / 2)) % KINDS;

/** One of the frames on the wall: a picture, boxed and named like a file in a sheet of variants. */
function tile(kind: number, t: Clock): Layer {
  const { cut, rim } =
    kind === MIDDLE
      ? finishedStages(t, W / 2, H / 2)
      : stages({
          cx: W / 2,
          cy: H / 2,
          form: form(kind * 3 + 1),
          rotation: frame.mul(0.4 + kind * 0.13).add(kind * 50),
          seed: 23 + kind * 7,
          flow: 0.03,
        });
  return stack(
    black(),
    move(stack(cut, rim), { scale: 1.28 }),
    draw(stroked(rect({ x: 8, y: 8, width: W - 16, height: H - 16 }), "#5a5a5a", 8)),
    label({
      content: `${String(417 + kind * 263).padStart(4, "0")}.json`,
      x: 60,
      baseline: H - 64,
      size: 96,
    }),
  );
}

/** Where a copy of one kind of tile stands in a wall of `cols` by `rows`, the kinds taking turns. */
function grid(kind: number, wall: Grid) {
  const index = instance.mul(KINDS).add(kind);
  return {
    count: (wall.cols * wall.rows) / KINDS,
    x: mod(index, wall.cols)
      .sub((wall.cols - 1) / 2)
      .mul(PITCH[0]),
    y: floor(index.div(wall.cols))
      .sub((wall.rows - 1) / 2)
      .mul(PITCH[1]),
  };
}

/** The wall of pictures. */
function near(kind: number, t: Clock): Scene {
  const { count, x, y } = grid(kind, NEAR);
  return n.instance_3d({
    count,
    position: vec3(x, y, 0),
    scene: n.image_plane_3d({ width: TILE, source: tile(kind, t), opaque: true }),
  });
}

/** The film's six-petalled form, as how far its outline is from the centre at `angle`. */
function petals(angle: Expr<number>): Expr<number> {
  return cos(angle.mul(6)).mul(-0.25).add(0.75).mul(PETAL);
}

/** A flat tile of one colour, `size` world units a side, one unit in front of its own origin. */
function chip(paint: Hex, size: number): Scene {
  return n.image_plane_3d({
    width: size,
    position: [0, 0, 1],
    source: n.background({ paint, width: 8, height: 8 }),
    opaque: true,
  });
}

/**
 * The light of the wall's picture: inside the form, each tile is as large as the light there is
 * near its ink, and stands as far off the wall as the light is strong. A copy's scale along Z is
 * how far off the wall it stands, since a tile hangs one unit in front of its own origin.
 */
function light(kind: number): Scene {
  const { count, x, y } = grid(kind, FAR);
  const inside = when(hypot(x, y).lt(petals(atan2(y, x))), 1, 0);
  const [u, v, phase] = [x.div(62), y.div(62), 5.4];
  const waves = sin(u.mul(2.1).add(phase))
    .add(sin(v.mul(2.9).sub(phase * 0.8)))
    .add(
      sin(
        u
          .add(v)
          .mul(1.7)
          .add(phase * 1.3),
      ),
    )
    .add(
      sin(
        hypot(u.sub(0.6), v.add(0.3))
          .mul(3.3)
          .sub(phase * 1.1),
      ),
    );
  const heat = clamp(waves.div(5).add(0.5), 0, 1);
  const size = max(
    abs(heat.mul(KINDS - 1).sub(kind))
      .mul(-1)
      .add(1),
    0,
  )
    .mul(inside)
    .mul(2.1);
  return n.instance_3d({
    count,
    position: vec3(x, y, kind * 0.02),
    scale: vec3(size, size, heat.mul(inside).mul(RELIEF)),
    scene: n.image_plane_3d({
      width: TILE,
      position: [0, 0, 1],
      source: n.background({ paint: INKS[kind] ?? WHITE, width: 16, height: 9 }),
      opaque: true,
    }),
  });
}

interface Trace {
  /** Tiles along one outline. */
  readonly count: number;
  /** How many outlines, each larger and fainter than the one inside it. */
  readonly rings: number;
  /** The size of the innermost, as a multiple of the form's. */
  readonly spread: number;
  readonly paint: Hex;
  /** A tile's side in world units. */
  readonly tile: number;
}

/** Tiles along the form's outline, flat on the wall. */
function traced({ count, rings, spread, paint, tile }: Trace): Scene {
  const ring = floor(instance.div(count));
  const angle = mod(instance, count).mul((2 * Math.PI) / count);
  const radius = petals(angle).mul(ring.mul(0.16).add(spread));
  const size = ring.mul(-0.2).add(1);
  return n.instance_3d({
    count: count * rings,
    position: vec3(cos(angle).mul(radius), sin(angle).mul(radius), 0),
    scale: vec3(size, size, 0.02),
    scene: chip(paint, tile),
  });
}

/**
 * The wall as the film's picture: its light, its rim, its echoes and its ring of ticks, all of
 * tiles. Nothing about a copy reads the frame, so the wall is laid out once: it turns, and
 * `relief` lifts its light off it, on the groups the tiles are in.
 */
function far(relief: Expr<number>): Scene {
  const angle = instance.mul((2 * Math.PI) / TICKS);
  return n.merge_3d({
    objects: [
      n.merge_3d({
        rotation: vec3(0, 0, frame.mul(-0.45)),
        scale: vec3(1, 1, relief),
        objects: [
          ...Array.from({ length: KINDS }, (_, kind) => light(kind)),
          traced({ count: RIM, rings: 1, spread: 1, paint: WHITE, tile: 2.4 }),
          traced({ count: ECHO, rings: ECHOES, spread: 1.16, paint: "#8a8a8a", tile: 1.5 }),
        ],
      }),
      n.instance_3d({
        count: TICKS,
        rotation: vec3(0, 0, frame.mul(-0.35)),
        position: vec3(cos(angle).mul(RING), sin(angle).mul(RING), 0),
        scene: chip("#9aa0c8", 2.2),
      }),
    ],
  });
}

/** A place the film runs, as the headline over the wall from frame `at`, with a line of small type under it. */
function place(lines: readonly [string, string], note: string, at: number): Layer {
  const boxed = { highlight: { paint: BLACK, padding: [26, 0] } } as const;
  const line = { x: MARGIN, size: 220, weight: HEAVY, ...boxed } as const;
  const head = slam(
    stack(
      text({ ...line, content: lines[0], baseline: 470 }),
      text({ ...line, content: lines[1], baseline: 700 }),
    ),
    at,
    { from: 1.16, pivot: [MARGIN, 600], blur: 0.2 },
  );
  const small = text({
    content: note,
    x: tween(MARGIN - 60, MARGIN, at + 8, 12, ease.outExpo),
    baseline: 806,
    size: 36,
    family: MONO,
    color: DIM,
    opacity: tween(0, 1, at + 8, 6),
    highlight: { paint: BLACK, padding: [26, 10] },
  });
  return stack(head, small);
}

/** The picture is one of a wall of pictures, and from far enough back the wall is a picture: a relief, seen from three places. */
export const wall: Shot = {
  name: "wall",
  sixteenths: 32,
  build(t) {
    const cuts = [0, 4, 6, 9, 12].map((six) => beat(t, six));
    const last = cuts.length - 1;
    const drawn = cuts[last] ?? 0;
    const browser = beat(t, 17);
    const server = beat(t, 23);
    const home = beat(t, 30);
    const turns = [browser, server, home];

    // The camera backs off on each cut, and keeps drifting back until the next.
    const distances = ROWS.map((rows) => reach(rows * PITCH[1]));
    const distance = keyframes(
      frame,
      key(-1, distances[0] ?? 0, "hold"),
      ...cuts.flatMap((at, i) => {
        const from = distances[i] ?? 0;
        const until = (cuts[i + 1] ?? t.frames + 1) - 1;
        return [key(at, from, "linear"), key(until, from * (i === last ? 1 : 1.07), "hold")];
      }),
    );
    const front = n.camera_3d({ fov: FOV, far: 2000, position: vec3(0, 0, distance) });

    const yaw = snaps(
      0,
      [
        [browser, -40, 0.06],
        [server, 34, -0.07],
        [home, 0],
      ],
      t.frames,
    );
    const pitch = snaps(
      0,
      [
        [browser, 20],
        [server, 40],
        [home, 0],
      ],
      t.frames,
    );
    const back = snaps(
      1,
      [
        [browser, 0.88],
        [server, 1.02],
        [home, 1],
      ],
      t.frames,
    );
    // The picture swells off the wall while the camera still faces it, then the turns show how far.
    const relief = snaps(
      0.0005,
      [
        [drawn, 0.04, 0.006],
        [browser, 1],
        [home, 0.0005],
      ],
      t.frames,
    );
    const side = n.camera_3d({
      fov: FOV,
      far: 2000,
      position: orbit(yaw, pitch, back.mul(distances[last] ?? 0), [-ASIDE, 0, 0]),
      look_at: true,
      target: [-ASIDE, 0, 0],
    });

    const kinds = Array.from({ length: KINDS }, (_, kind) => kind);
    const view = (camera: Scene, tiles: readonly Scene[], supersample: number) =>
      n.render_3d({ supersample, scene: n.merge_3d({ objects: [camera, ...tiles] }) });
    const walls = pick(
      flag(frame.gte(drawn)),
      // A near tile's edges are black on black, and its picture is filtered: drawing larger buys nothing.
      view(
        front,
        kinds.map((kind) => near(kind, t)),
        1,
      ),
      // Every sample of the smear lays the whole wall out again, so it takes few.
      whipped(view(side, [far(relief)], 2), turns, 4),
    );

    const readout = { size: 24, highlight: { paint: BLACK, padding: [10, 4] } } as const;
    const whole = stack(
      black(),
      walls,
      pick(
        count([browser, server]),
        place(["On a", "GPU."], "wgpu   Vulkan   Metal   DirectX 12", 0),
        place(["In a", "browser."], "WebGPU player", browser),
        place(["On a", "server."], "$ lumen-server   POST /renders   202", server),
      ),
      label({ ...readout, content: "instance_3d", x: MARGIN, baseline: 84 }),
      label({
        ...readout,
        content: concat("count ", words(cuts, COUNTS)),
        x: MARGIN,
        baseline: 120,
        color: WHITE,
      }),
      label({
        ...readout,
        content: concat("camera z ", format(distance, 1)),
        baseline: 84,
        ...RIGHT,
      }),
    );
    return screen(whole, { split: pulse([...cuts.slice(1), ...turns], 3, 7), seed: stepped(2) });
  },
};
