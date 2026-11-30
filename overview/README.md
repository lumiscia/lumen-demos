# A video is a file

A film about Lumen, 1920×1080 at 60 fps, 1778 frames (about 30 s) and silent. Its cuts sit on
the sixteenth notes of a 170 BPM track, measured into `src/track.ts`. The film's subject is a
morphing form seen as a window onto flowing light. The film types the claim, prints itself in the
characters of its own composition JSON, edits, diffs, generates and renders the form, then
ends in 3D: the frame becomes a stack of sheets, then a wall of 100,000 instanced tiles, then the
name in pieces hung in depth.

- `src/main.ts`: renders the film.
- `src/film.ts`: the shots in order, each a template clip on the track, built until the size it
  prints is its own.
- `src/track.ts`: the track's grid and the accents of its hits, and a shot's clock.
- `src/theme.ts`: canvas, margins, colours, fonts and grid sizes.
- `src/shots/`: one file per shot.
- `src/components/`: the pieces the shots share, such as the picture, the cells that print it in
  the film's source, the node graph, the glitch pass and the 3D stage.
- `src/shaders/`: the WGSL for the cells and the glitch pass, defined once each in the
  composition's `shaders`.
- `src/lib/`: font measuring, signals, noise, the heat ramp, the form outlines and offsets into
  the source.

```sh
pnpm check
pnpm render --frame 600   # output/frame-600.png
pnpm render               # output/render.mp4
```
