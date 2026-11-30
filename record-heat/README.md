# Record heat

A newsroom-style data graphic of the kind a publisher renders automatically from a dataset. It draws 146 years of NASA GISTEMP v4 global temperature anomalies onto a chart, calls out the record year, holds, and wipes back to the empty chart to loop.

## Data

`src/data.ts` holds the complete years of the `J-D` column from <https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv> (downloaded 2026-11-29; raw copy at `output/gistemp.csv`). `src/facts.ts` derives the record year, the coldest year and the run of recent record years from it, and throws if the record no longer matches the headline.

```sh
pnpm render                 # output/render.mp4
pnpm render --frame 185     # output/frame-185.png
```
