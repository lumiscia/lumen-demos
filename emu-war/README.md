# Emu War

A 12 s, 1080×1920 "faceless history short" in the style of the stick-figure explainer channels: cartoon soldiers and emus, outlined in dark ink with flat fills and one cel-shade tone, standing on warm stock footage with soft contact shadows, under one-word-at-a-time captions.

"In 1932, Australia went to war with emus. The army sent soldiers with two machine guns. The emus scattered every time. The army withdrew. The emus won." Four shots cut on the sentences: a flock in a wheat field that looks up on "war"; two soldiers with Lewis guns on tripods; the flock bolting in every direction while a soldier clutches his head; and a smug emu as the last soldier trudges off down a path. Each shot pushes in slowly.

Figures are posed in plain TypeScript, so limbs (solved with two-bone IK), blinks, brows, walk and run cycles are ordinary maths. `actor` samples a figure's pose every other frame and morphs each part's path between samples; the figure's parts are `path_2d` outlines with `fill_2d` and `stroke_2d` styles in a `merge_2d` that places and scales it. Line weights are divided by a figure's scale, so the outline stays the same on screen at every depth, and each shot places figures by a horizon line so their size follows their distance. A shot's figures draw in one `render_2d` pass over its footage, and the captions are one `text_2d` whose text steps through the script.

- `src/main.ts`: renders the film.
- `src/film.ts`: the composition: the shots in a `switch`, under the vignette and captions.
- `src/script.ts`: the words, the frames they land on, and the shot cuts.
- `src/theme.ts`: canvas, palette, line weights and the caption face.
- `src/shots/`: the four shots.
- `src/figures/`: the soldier, the emu and the Lewis gun as drawings of a pose, their moves (idles, pecks, runs, the trudge) and the IK.
- `src/components/`: `actor`, which turns a pose function into a drawing with a contact shadow; the footage and its camera push; the captions and the vignette.
- `src/lib/`: points, path data, keyframe tracks and easing curves.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 212    # output/frame-212.png
```

## Footage

Free Mixkit clips (Mixkit licence: commercial use, no attribution). The licence doesn't allow redistributing them, so they aren't committed: download them to `output/footage/` before rendering. Each shot holds one frame of its clip as a still background.

- `mixkit-17547-wheat-sunrise.mp4`: https://assets.mixkit.co/videos/17547/17547-720.mp4 (shots 1 and 3)
- `mixkit-7728-wheat-tracks.mp4`: https://assets.mixkit.co/videos/7728/7728-720.mp4 (shot 2, graded warmer)
- `mixkit-2509-heath-sunset.mp4`: https://assets.mixkit.co/videos/2509/2509-1080.mp4 (shot 4)

```sh
mkdir -p output/footage && cd output/footage
curl -L -o mixkit-17547-wheat-sunrise.mp4 https://assets.mixkit.co/videos/17547/17547-720.mp4
curl -L -o mixkit-7728-wheat-tracks.mp4 https://assets.mixkit.co/videos/7728/7728-720.mp4
curl -L -o mixkit-2509-heath-sunset.mp4 https://assets.mixkit.co/videos/2509/2509-1080.mp4
```
