import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";

import { draw, filled, rect, stroked } from "../components/draw.js";
import { pick, show, stack, white, type Layer } from "../components/layers.js";
import { move, SNAP, snaps, whipped } from "../components/motion.js";
import { FOV, LOCK, orbit, sheet } from "../components/stage.js";
import { wipe } from "../components/wipe.js";
import { flag } from "../lib/signals.js";
import { BLACK, MONO, SERIF, W, type Hex } from "../theme.js";
import { beat } from "../track.js";
import type { Shot } from "./shot.js";

const WIPE = 10;
const ADDRESS = "github.com/lumiscia/lumen-oss";

/** The corner of the box round the name, which is cut into `COLUMNS` cells. */
const BOX = [576, 366] as const;
const CELL = [192, 256] as const;
const COLUMNS = 4;
/** The depths the pieces hang between, in world units from the card toward the camera. */
const DEPTHS = [-6, 4.5] as const;

interface Piece {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly z: number;
}

/** The name's box cut into pieces of three sizes, each hung at a depth of its own. */
function pieces(): Piece[] {
  let drawn = 0;
  // Multiples of the golden ratio: scattered evenly over 0..1, and the same on every build.
  const next = () => ((drawn += 1) * 0.6180339887) % 1;
  const split = (x: number, y: number, width: number, height: number, chance: number): Piece[] => {
    if (next() > chance) {
      return [{ x, y, width, height, z: DEPTHS[0] + next() * (DEPTHS[1] - DEPTHS[0]) }];
    }
    const [w, h] = [width / 2, height / 2];
    return [0, 1, 2, 3].flatMap((q) =>
      split(x + (q % 2) * w, y + Math.floor(q / 2) * h, w, h, chance - 0.5),
    );
  };
  return Array.from({ length: COLUMNS }, (_, cell) =>
    split(BOX[0] + cell * CELL[0], BOX[1], ...CELL, 0.85),
  ).flat();
}

/** A centred line of small type that rises into place from frame `at`. */
function small(
  content: string,
  baseline: number,
  size: number,
  color: Hex,
  at: number,
): ReturnType<typeof n.text> {
  return n.text({
    content,
    font_family: MONO,
    font_size: size,
    color,
    position: e.vec2(W / 2, e.tween(baseline + 22, baseline, at, 30, "out_expo")),
    alignment_horizontal: "center",
    alignment_vertical: "baseline",
    opacity: e.tween(0, 1, at, 24, "out_cubic"),
  });
}

/** The name, as the melody comes in: pieces hung in depth that are one word from one place. */
export const end: Shot = {
  name: "end",
  sixteenths: 65,
  enter: WIPE,
  build(t) {
    const word = n.text({
      content: "Lumen",
      font_family: SERIF,
      font_size: 300,
      color: BLACK,
      position: [W / 2, 600],
      alignment_horizontal: "center",
      alignment_vertical: "baseline",
      font_features: { liga: 0 },
    });
    const turns = [beat(t, 5), beat(t, 11)] as const;
    const locked = beat(t, 21);
    // Each place the lens stops is nearer the one where the pieces line up.
    const yaw = snaps(-60, [
      [0, -42, 0.1],
      [turns[0], 30, -0.09],
      [turns[1], -16, 0.08],
      [locked, 0],
    ]);
    const pitch = snaps(20, [
      [0, 12],
      [turns[0], -12],
      [turns[1], 16],
      [locked, 0],
    ]);
    const back = snaps(0.74, [
      [0, 0.8],
      [turns[0], 0.86],
      [turns[1], 0.93],
      [locked, 1],
    ]);
    const all = pieces();
    const edges = draw(
      ...all.map((piece) =>
        stroked(
          rect({
            x: piece.x + 3,
            y: piece.y + 3,
            width: piece.width - 6,
            height: piece.height - 6,
          }),
          "#b4b4b4",
        ),
      ),
    );
    const cut = stack(word, show(edges, e.tween(1, 0, locked, SNAP, "out_cubic")));
    const scene = n.merge_3d({
      objects: [
        n.camera_3d({ fov: FOV, position: orbit(yaw, pitch, back.mul(LOCK)), look_at: true }),
        // A piece nearer the lens is drawn smaller by as much, so from the lens's last place
        // each one covers exactly its own part of the word.
        ...all.map((piece) => {
          const scale = (LOCK - piece.z) / LOCK;
          return sheet(cut, {
            region: [piece.x, piece.y, piece.width, piece.height],
            position: [0, 0, piece.z],
            scale: [scale, scale, 1],
          });
        }),
      ],
    });
    const hung = whipped(n.render_3d({ supersample: 1, scene }), [0, ...turns, locked]);
    const linked = beat(t, 25);
    const address = small(ADDRESS, 741, 30, BLACK, linked);
    const card: Layer = stack(
      white(),
      // Once the pieces line up they are the word, so the word itself takes their place.
      pick(flag(e.frame.gte(locked + SNAP)), hung, word),
      address,
      // A cursor after the address, blinking on the beat.
      draw(
        filled(
          rect({
            x: e
              .text_width(address)
              .div(2)
              .add(W / 2 + 10),
            y: 716,
            width: 16,
            height: 30,
          }),
          BLACK,
          {
            opacity: flag(e.frame.gte(linked + 24).and(e.mod(e.frame.sub(linked), 42).lt(21))),
          },
        ),
      ),
      small(
        "Every frame of this film is one JSON file, written with the Lumen SDK and rendered by Lumen.",
        985,
        24,
        "#00000099",
        beat(t, 29),
      ),
    );
    // The card drifts toward the camera from the lock until the film ends.
    const drift = e.tween(1, 1.04, locked, t.frames - locked, "out_quad");
    return wipe(move(card, { scale: drift }), WIPE);
  },
};
