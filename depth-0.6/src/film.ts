import { Composition, defineComposition, floor, frame, nodes as n } from "@lumiscia/lumen-shared";
import { glitch } from "./components/glitch.js";
import { kick, pulses } from "./components/motion.js";
import { black } from "./components/scene.js";
import type { Shot } from "./shots/shot.js";
import { dots } from "./shots/dots.js";
import { ignite } from "./shots/ignite.js";
import { kaleido } from "./shots/kaleido.js";
import { lattice } from "./shots/lattice.js";
import { sign } from "./shots/sign.js";
import { strata } from "./shots/strata.js";
import { swarm } from "./shots/swarm.js";
import { tunnel } from "./shots/tunnel.js";
import { BEAT, FPS, H, W } from "./theme.js";
import { hits } from "./timing.js";

/** The edit: every shot in order, cut on the beat. */
const EDIT: readonly Shot[] = [ignite, tunnel, lattice, dots, kaleido, strata, swarm, sign];

export function createFilm(): Composition {
  const starts = EDIT.map((_, i) =>
    EDIT.slice(0, i).reduce((sum, shot) => sum + shot.beats * BEAT, 0),
  );
  const frames = EDIT.reduce((sum, shot) => sum + shot.beats * BEAT, 0);
  const clips = EDIT.map((shot, i) =>
    defineComposition({ name: shot.name, duration: shot.beats * BEAT, build: shot.build }).clip({
      start: starts[i] ?? 0,
    }),
  );
  const strikes = hits(starts.slice(1), frames);
  const by = (field: "crush" | "mosh" | "tear" | "split" | "invert") =>
    pulses(strikes.map((hit) => ({ at: hit.at, length: hit.length, value: hit[field] })));
  return new Composition({
    timeline: { fps: FPS, duration_frames: frames },
    renderSettings: { width: W, height: H },
    metadata: { name: "Depth", description: "An abstract film in Lumen 0.6's 3D, cut to 150 BPM." },
  }).addOutput(
    glitch(n.raster_multimerge({ layers: [black(), ...clips] }), {
      crush: by("crush"),
      mosh: by("mosh"),
      block: 48,
      tear: by("tear"),
      band: 14,
      slide: 260,
      split: by("split").add(kick(8).mul(5)).add(1.5),
      invert: by("invert"),
      scan: 0.12,
      seed: floor(frame.div(3)),
    }),
  );
}
