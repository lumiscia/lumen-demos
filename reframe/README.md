# Reframe

One generated clip cut into the three formats a social app ships: 9:16 reels with word-by-word captions, a 1:1 feed post with a title, and 16:9 YouTube with a lower third. Each format has its own crop, grade and overlays, and the film loops back to the full-frame source.

## Footage

`output/footage/veo-rain-street.mp4` is AI-generated with Google Veo (1280×720, 24 fps, 10 s). Footage isn't committed: put the clip at that path before you export or render. The crop focus, sizes and timings are in `src/theme.ts` and `src/film.ts`.

```sh
pnpm render                 # output/render.mp4
pnpm render --frame 120     # output/frame-120.png
```
