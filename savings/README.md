# Savings

An 8 s, 1920×1080 loop of the hand-drawn explainer a fintech or education app would render for a user: "$5 a day, for 10 years." A stick figure flicks a coin into a jar, a few more follow, and the pile sprouts a plant that grows into a tree while the years count up. It ends with the figure, hands on hips, beside the tree and the compounded total, then everything winds back into the jar for the loop.

The numbers come from the typed plan in `src/data.ts`: $5 a day as a monthly deposit (5 × 365 / 12) at 7% a year compounded monthly for 120 months comes to $26,323, shown as "≈ $26,300". Change the plan and the copy, the year count and the total follow.

The line work boils: every drawing has three versions, each point nudged by seeded noise, and its path data steps through them every 4 frames. Figure poses are built from joint positions with the same path commands in every pose, so `keyframes` interpolates them point by point. Drawings are `path_2d` outlines with `stroke_2d` and `fill_2d` styles, laid out in scene units around the jar and placed on the canvas by one `merge_2d`; the scene draws in three `render_2d` passes: the ground and falling coins, the coin pile (masked by a mound that rises as each coin lands, so it buries them), and everything in front of it.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition: the render passes and the copy over them.
- `src/data.ts`: the plan and the computed copy.
- `src/beats.ts`: the frames everything happens on.
- `src/theme.ts`: canvas, palette, fonts, line weights and the scene's origin.
- `src/drawings/`: the ground, the figure and its poses, the coins, the jar, the pile, and the tree with its leaves and coin fruit.
- `src/components/`: the headline with its year counter, and the total with its marker and footnote.
- `src/lib/`: the path builder, the boil, keyframe tracks and drawing helpers.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 200    # output/frame-200.png
```
