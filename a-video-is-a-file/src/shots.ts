import type { Ref, Stage } from "./kit.js";
import { diff, edit, generate, render, thesis, write } from "./claim.js";
import { browser, end, gpu, hero, server, stomps, storm } from "./proof.js";
import { drop, final, or, page, preroll } from "./setup.js";
import type { Clock } from "./track.js";

export interface Shot {
  readonly name: string;
  /** How long it runs, in sixteenth notes of the track. */
  readonly sixteenths: number;
  /** Frames at its start that it spends arriving over the shot before it, which plays on underneath. */
  readonly enter?: number;
  readonly build: (s: Stage, t: Clock) => Ref;
}

/** Numbers about the film that the film prints. */
export interface Facts {
  readonly kilobytes: number;
  readonly nodes: number;
  readonly compositions: number;
  readonly frames: number;
}

export function shots(facts: Facts): readonly Shot[] {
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
    gpu,
    browser,
    server,
    stomps(facts),
    end,
  ];
}
