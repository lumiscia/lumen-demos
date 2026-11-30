import { Composition, nodes as n } from "@lumiscia/lumen-shared";
import { pixelArt } from "./components/pixel.js";
import { diorama } from "./scenes/diorama.js";
import { FPS, FRAMES, H, W } from "./theme.js";

/** The diorama painted small as pixel art, then blown up to the frame a pixel to a square of pixels. */
export function createFilm(): Composition {
  const art = pixelArt(diorama("key"), diorama("light"));
  return new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Diorama",
      description: "A low-poly floating island in pixel art, turning through a day.",
    },
  }).addOutput(n.resize({ source: art, width: W, height: H, sampling: "nearest" }));
}
