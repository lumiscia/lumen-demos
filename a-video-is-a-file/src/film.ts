import { Composition, defineComposition } from "@lumiscia/lumen-shared";

import { hasTrack } from "./environment.js";
import { FPS, H, Stage, W, type Ref } from "./kit.js";
import { shots, type Facts, type Shot } from "./shots.js";
import { AUDIO, BARS, Clock, at } from "./track.js";

export const frames = at(BARS * 16);

/** Each shot's place in the track: they follow one another with no gaps. */
function schedule(list: readonly Shot[]): readonly Clock[] {
  let six = 0;
  return list.map((shot) => {
    const clock = new Clock(six, shot.sixteenths);
    six += shot.sixteenths;
    return clock;
  });
}

/** The film, with `source` as the text its cells are set in and `facts` as the numbers it prints. */
function build(source: string, facts: Facts): Composition {
  const list = shots(facts);
  const clocks = schedule(list);
  const film = new Composition({
    timeline: { fps: FPS, duration_frames: facts.frames },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "A video is a file",
      description: "A film about Lumen, written with the Lumen SDK.",
    },
  });
  // A shot plays on under the next one for as long as that one takes to arrive over it.
  const clips: Ref[] = list.map((shot, i) => {
    const clock = clocks[i] as Clock;
    const duration = clock.frames + (list[i + 1]?.enter ?? 0);
    const definition = defineComposition({
      name: shot.name,
      duration,
      build: (c) => shot.build(new Stage(c, source), clock),
    });
    return film.addNode(definition.clip({ start: clock.start, duration }));
  });
  const black = film.addNode({ type: "background", params: { paint: "#000000" } });
  const cut = film.addNode({ type: "raster_multimerge", inputs: { layers: [black, ...clips] } });
  film.addNode({ type: "media_output", inputs: { source: cut } });
  if (hasTrack) {
    film.addAudio({ source: AUDIO, start: 0, duration: facts.frames / FPS });
  }
  return film;
}

const EMPTY: Facts = { kilobytes: 0, nodes: 0, compositions: 0, frames: 0 };

export function createFilm(): Composition {
  const sixteenths = shots(EMPTY).reduce((sum, shot) => sum + shot.sixteenths, 0);
  if (sixteenths !== BARS * 16) {
    throw new Error(`The shots run ${sixteenths} sixteenths and the track's cut ${BARS * 16}.`);
  }
  // The cells print the film's own JSON and one shot prints its size, so it is built once for
  // the text and then until the size it prints is the size it has.
  const draft = build("", { ...EMPTY, frames }).toJSON();
  const source = JSON.stringify(draft);
  const compositions = Object.values(draft.compositions ?? {});
  const facts = {
    frames,
    compositions: compositions.length,
    nodes:
      draft.nodes.length +
      compositions.reduce((sum, composition) => sum + composition.nodes.length, 0),
  };
  let kilobytes = 0;
  let film = build(source, { ...facts, kilobytes });
  for (let pass = 0; pass < 5; pass += 1) {
    const size = Math.round(JSON.stringify(film).length / 1024);
    if (size === kilobytes) {
      break;
    }
    kilobytes = size;
    film = build(source, { ...facts, kilobytes });
  }
  return film;
}
