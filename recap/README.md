# Recap

An 8 s, 1920×1080 loop of the year-end recap a running app ("Stride") would render for each user with one API call. It is set for a small landing tile, so every beat is one giant Anton numeral and one short line: the distance counting up, the longest streak beside day marks that fill one by one, the top route drawn on beside the fastest 5k, and a share card that is sent off the top as the first beat comes back in.

Everything comes from the typed row in `src/data.ts`, including the route as points in metres. Swap the row and the film follows: numerals are sized with the engine's `textWidth`, longer names and route names shrink to fit, and longer streaks wrap the day marks onto more rows.

- `src/theme.ts`: palette, faces, beat timing.
- `src/sheet.ts`: the wordmark and the sheets that slide up over each other.
- `src/distance.ts`, `src/streak.ts`, `src/route.ts`, `src/share.ts`: one beat each. `src/path.ts` fits and smooths the route.
- `src/film.ts`: the composition.

```sh
pnpm render                 # output/render.mp4
pnpm render --frame 120     # output/frame-120.png
```
