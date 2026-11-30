import {
  Composition,
  frame,
  nodes as n,
  when,
  type Condition,
  type Num,
} from "@lumiscia/lumen-shared";
import { paperFinish } from "./components/paper.js";
import { bounce } from "./shots/bounce.js";
import { burst } from "./shots/burst.js";
import { cloth } from "./shots/cloth.js";
import { contours } from "./shots/contours.js";
import { dashes } from "./shots/dashes.js";
import { end } from "./shots/end.js";
import { islands } from "./shots/islands.js";
import { marble } from "./shots/marble/index.js";
import { morph } from "./shots/morph.js";
import { open } from "./shots/open.js";
import { orbits } from "./shots/orbits.js";
import { overprint } from "./shots/overprint.js";
import { pile } from "./shots/pile.js";
import { rosette } from "./shots/rosette.js";
import { smear } from "./shots/smear.js";
import { snake } from "./shots/snake.js";
import { spin } from "./shots/spin.js";
import { truchet } from "./shots/truchet.js";
import { twist } from "./shots/twist.js";
import { wave } from "./shots/wave.js";
import { FPS, H, W } from "./theme.js";
import { EDIT, FRAMES, type ShotName } from "./timing.js";

const SHOTS = {
  open,
  dashes,
  orbits,
  bounce,
  morph,
  snake,
  truchet,
  twist,
  pile,
  rosette,
  cloth,
  contours,
  islands,
  overprint,
  wave,
  smear,
  burst,
  spin,
  marble,
  end,
} satisfies Record<ShotName, unknown>;

/** The shots that aren't cut paper, and so don't get its fibre. */
const CLEAN: ReadonlySet<ShotName> = new Set(["snake", "rosette", "wave", "spin", "end"]);

/** True on the frames of the cut-paper shots. */
function onPaper(): Condition {
  const clean = EDIT.filter((cut) => CLEAN.has(cut.shot)).map(({ start, length }) =>
    frame.gte(start).and(frame.lt(start + length)),
  );
  return clean.reduce((either, cut) => either.or(cut)).not();
}

/** The index of the cut on screen. */
function onScreen(): Num {
  return EDIT.slice(1).reduceRight<Num>(
    (later, next, k) => when(frame.lt(next.start), k, later),
    EDIT.length - 1,
  );
}

/**
 * The whole film: every cut is a clip of its shot, finished with paper fibre. A switch shows one
 * clip at a time, so the clips off screen cost nothing.
 */
export function createFilm(): Composition {
  const cuts = EDIT.map(({ shot, start, length, from }) =>
    SHOTS[shot].clip({ start, duration: length, offset: from }),
  );
  const film = n.switch({ layers: cuts, selected_layer: onScreen() });
  return new Composition({
    metadata: {
      name: "Launch film",
      description: `${(FRAMES / FPS).toFixed(1)}-second launch film for Lumen 0.5.0, built as one Lumen composition.`,
    },
    renderSettings: { width: W, height: H },
    timeline: { fps: FPS, duration_frames: FRAMES },
  }).addOutput(paperFinish(film, onPaper()));
}
