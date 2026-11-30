# Recap

An 8 s, 1920×1080 loop of the year-end recap a running app ("Stride") would render for each user with one API call. It is set for a small landing tile, so every beat is one giant Anton numeral and one short line: the distance counting up, the longest streak beside day marks that fill one by one, the top route drawn on beside the fastest 5k, and a share card that is sent off the top as the first beat comes back in.

Everything comes from the typed row in `src/data.ts`, including the route as points in metres. Swap the row and the film follows: numerals are sized with the engine's text measurement, longer names and route names shrink to fit, and longer streaks wrap the day marks onto more rows.

- `src/data.ts`: the row.
- `src/theme.ts`: canvas, palette, sheet colours and faces. `src/timing.ts`: length and beat starts.
- `src/film.ts`: the composition, four sheets stacked.
- `src/components/`: drawing helpers, motion, type setting, the wordmark and the sheet that slides up over the one before.
- `src/shots/`: one beat each: `distance`, `streak`, `route` and `share`.
- `src/lib/`: number formatting, and fitting and smoothing the route.

Each beat's shapes draw in one `render_2d` pass; the streak's day marks are one `instance_2d`, and each sheet is drawn only while it can be seen.

```sh
pnpm render                # output/render.mp4
pnpm render --frame 120    # output/frame-120.png
```
