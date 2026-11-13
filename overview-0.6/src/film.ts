import { Composition, defineComposition, nodes as n } from "@lumiscia/lumen-shared";

import { black } from "./components/layers.js";
import { hasTrack } from "./lib/environment.js";
import { diff } from "./shots/diff.js";
import { drop } from "./shots/drop.js";
import { edit } from "./shots/edit.js";
import { end } from "./shots/end.js";
import { final } from "./shots/final.js";
import { generate } from "./shots/generate.js";
import { hero } from "./shots/hero.js";
import { or } from "./shots/or.js";
import { page } from "./shots/page.js";
import { browser, server } from "./shots/places.js";
import { preroll } from "./shots/preroll.js";
import { render } from "./shots/render.js";
import type { Shot } from "./shots/shot.js";
import { stack } from "./shots/stack.js";
import { stomps } from "./shots/stomps.js";
import { storm } from "./shots/storm.js";
import { thesis } from "./shots/thesis.js";
import { write } from "./shots/write.js";
import { FPS, H, W } from "./theme.js";
import { AUDIO, BARS, FRAMES, clock } from "./timing.js";

/** The edit, in order. `kilobytes` is the film's own size, which one shot prints. */
function shots(kilobytes: number): readonly Shot[] {
  return [
    preroll,
    drop,
    final,
    or,
    page,
    thesis,
    edit,
    write,
    diff,
    generate,
    render,
    hero,
    storm,
    stack,
    browser,
    server,
    stomps(kilobytes),
    end,
  ];
}

/** The film, with `source` as the text its cells are set in. */
function build(source: string, kilobytes: number): Composition {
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
  const film = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "A video is a file",
      description: "A film about Lumen, written with the Lumen SDK.",
    },
  }).addOutput(n.raster_multimerge({ layers: [black(), ...clips] }));
  return hasTrack ? film.addAudio({ source: AUDIO, start: 0, duration: FRAMES / FPS }) : film;
}

export function createFilm(): Composition {
  const sixteenths = shots(0).reduce((sum, shot) => sum + shot.sixteenths, 0);
  if (sixteenths !== BARS * 16) {
    throw new Error(`The shots run ${sixteenths} sixteenths and the track's cut ${BARS * 16}.`);
  }
  // The cells print the film's own JSON and one shot prints its size, so it is built once for
  // the text and then until the size it prints is the size it has.
  const source = JSON.stringify(build("", 0));
  let kilobytes = 0;
  let film = build(source, kilobytes);
  for (let pass = 0; pass < 5; pass += 1) {
    const size = Math.round(JSON.stringify(film).length / 1024);
    if (size === kilobytes) {
      break;
    }
    kilobytes = size;
    film = build(source, kilobytes);
  }
  return film;
}
