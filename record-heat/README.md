# Record heat

A newsroom-style data graphic of the kind a publisher renders automatically from a dataset, 1920×1080 at 30 fps, 8 s, looping. It draws 146 years of NASA GISTEMP v4 global temperature anomalies onto a chart, calls out the record year, holds, and wipes back to the empty chart to loop.

## Data

`src/data.ts` holds the complete years of the `J-D` column from <https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv> (downloaded 2026-11-29). `src/facts.ts` derives the record year, the coldest year and the run of recent record years from it, and throws if the record no longer matches the headline.

## Layout

- `src/film.ts`: the composition: every chart mark in one `render_2d` pass, with the type set over it.
- `src/beats.ts`: length, beats and the clocks the line draws and wipes by.
- `src/theme.ts`: canvas, palette and type.
- `src/copy.ts`: the headline, dek and source line.
- `src/chart/`: the scale, grid, bars, line, its leading tip, the record and coldest-year marks, and the axis labels.
- `src/components/`, `src/lib/`: drawing helpers, the callout's glyph rise and small number helpers.

```sh
pnpm render                # output/render.mp4
pnpm render --frame 185    # output/frame-185.png
```
