# Savings

An 8 s, 1920×1080 loop of the hand-drawn explainer a fintech or education app would render for a user: "$5 a day, for 10 years." A stick figure flicks a coin into a jar, a few more follow, and the pile sprouts a plant that grows into a tree while the years count up. It ends with the figure, hands on hips, beside the tree and the compounded total, then everything winds back into the jar for the loop.

The numbers come from the typed plan in `src/data.ts`: $5 a day as a monthly deposit (5 × 365 / 12) at 7% a year compounded monthly for 120 months comes to $26,323, shown as "≈ $26,300". Change the plan and the copy, the year count and the total follow.

The line work boils: every drawing has three versions, each point nudged by seeded noise, and a `switch` steps through them every 4 frames. Figure poses are built from joint positions with the same path commands in every pose, so `keyframes` interpolates them point by point.

- `src/data.ts`: the plan and the computed copy.
- `src/theme.ts`: palette, line weights, the scene origin and beat timing.
- `src/ink.ts`: the path builder, boil and stroke helpers.
- `src/figure.ts`: the poses and the figure's timeline.
- `src/jar.ts`: the falling coins, the pile and the jar.
- `src/tree.ts`: trunk, branches, leaf clumps and coin fruit.
- `src/copy.ts`: the line, the year counter, the total and its footnote.
- `src/film.ts`: the ground and the composition.

```sh
pnpm render                 # output/render.mp4
pnpm render --frame 200     # output/frame-200.png
```
