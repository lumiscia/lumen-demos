import { Composition } from "remotion";
import { Film } from "./film.js";
import { durationInFrames, fps, height, width } from "./timing.js";

export function Root() {
  return (
    <Composition
      id="Boxed"
      component={Film}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={durationInFrames}
    />
  );
}
