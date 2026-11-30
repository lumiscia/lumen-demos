import { Composition, defineComposition, nodes as n } from "@lumiscia/lumen-sdk";

import { black } from "./components/layers.js";
import { diff } from "./shots/diff.js";
import { drop } from "./shots/drop.js";
import { edit } from "./shots/edit.js";
import { end } from "./shots/end.js";
import { final } from "./shots/final.js";
import { generate } from "./shots/generate.js";
import { hero } from "./shots/hero.js";
import { or } from "./shots/or.js";
import { page } from "./shots/page.js";
import { preroll } from "./shots/preroll.js";
import { render } from "./shots/render.js";
import { rise } from "./shots/rise.js";
import { sheets } from "./shots/sheets.js";
import type { Shot } from "./shots/shot.js";
import { stomps } from "./shots/stomps.js";
import { storm } from "./shots/storm.js";
import { wall } from "./shots/wall.js";
import { write } from "./shots/write.js";
import { FPS, H, W } from "./theme.js";
import { BARS, FRAMES, clock } from "./track.js";

/** The edit, in order. `kilobytes` is the film's own size, which one shot prints. */
function shots(kilobytes: number): readonly Shot[] {
  return [
    preroll,
    drop,
    final,
    or,
    page,
    rise,
    edit,
    write,
    diff,
    generate,
    render,
    hero,
    storm,
    sheets,
    wall,
    stomps(kilobytes),
    end,
  ];
}

/** The film, with `source` as the text its cells are set in. */
function assemble(source: string, kilobytes: number): Composition {
  const list = shots(kilobytes);
  let from = 0;
  // A shot plays on under the next one for as long as that one takes to arrive over it.
  const clips = list.map((shot, i) => {
    const t = clock(from, shot.sixteenths);
    from += shot.sixteenths;
    const duration = t.frames + (list[i + 1]?.enter ?? 0);
    return defineComposition({
      name: shot.name,
      duration,
      build: () => shot.build(t, source),
    }).clip({ start: t.start, duration });
  });
  return new Composition({
    timeline: { fps: FPS, durationFrames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "A video is a file",
      description: "A film about Lumen, written with the Lumen SDK.",
    },
  }).addOutput(n.raster_multimerge({ layers: [black(), ...clips] }));
}

/**
 * The film. Its cells print its own JSON and one shot prints its size, so it is built once for
 * the text, then again until the size it prints is the size it has.
 */
export function createFilm(): Composition {
  const sixteenths = shots(0).reduce((sum, shot) => sum + shot.sixteenths, 0);
  if (sixteenths !== BARS * 16) {
    throw new Error(`The shots run ${sixteenths} sixteenths and the track's cut ${BARS * 16}.`);
  }
  const source = JSON.stringify(assemble("", 0));
  let kilobytes = 0;
  let film = assemble(source, kilobytes);
  for (let pass = 0; pass < 5; pass += 1) {
    const size = Math.round(JSON.stringify(film).length / 1024);
    if (size === kilobytes) {
      break;
    }
    kilobytes = size;
    film = assemble(source, kilobytes);
  }
  return film;
}
