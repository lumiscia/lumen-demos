# Emu War

A 12 s, 1080×1920 "faceless history short" in the style of the stick-figure explainer channels: cartoon soldiers and emus, outlined in dark ink with flat fills and one cel-shade tone, standing on warm stock footage with soft contact shadows, under one-word-at-a-time captions.

"In 1932, Australia went to war with emus. The army sent soldiers with two machine guns. The emus scattered every time. The army withdrew. The emus won." Four shots cut on the sentences: a flock in a wheat field that looks up on "war"; two soldiers with Lewis guns on tripods; the flock bolting in every direction while a soldier clutches his head; and a smug emu as the last soldier trudges off down a path. Each shot pushes in slowly.

Figures are built from poses in plain TypeScript. `actor` samples a figure's pose function every other frame and keys each part's path data between samples, so limbs (solved with two-bone IK), blinks, brows, walk and run cycles are ordinary maths. Line weights are divided by a figure's scale, so the outline stays the same on screen at every depth, and each shot places figures by a horizon line so their size follows their distance.

- `src/theme.ts`: canvas, palette, line weights, fonts.
- `src/script.ts`: the words and the frames they land on, and the shot cuts.
- `src/ink.ts`: path builders, IK and `actor`, which turns a pose function into layers with a contact shadow.
- `src/soldier.ts`, `src/emu.ts`, `src/gun.ts`: the characters and the Lewis gun.
- `src/cast.ts`: pose blending, idles, pecks, runs and the trudge.
- `src/footage.ts`: cover-cropping, slowing and warming the clips, and the camera push.
- `src/shots/`: the four shots.
- `src/captions.ts`: the word-by-word captions.
- `src/film.ts`: the composition and vignette.

```sh
pnpm check
pnpm render --frame 212   # output/frame-212.png
pnpm render               # output/render.mp4
```

## Footage

Free Mixkit clips (Mixkit licence: commercial use, no attribution), downloaded to `output/footage/`. Each shot holds one frame of its clip as a still background:

- `mixkit-17547-wheat-sunrise.mp4`: https://assets.mixkit.co/videos/17547/17547-720.mp4 (shots 1 and 3)
- `mixkit-7728-wheat-tracks.mp4`: https://assets.mixkit.co/videos/7728/7728-720.mp4 (shot 2, graded warmer)
- `mixkit-2509-heath-sunset.mp4`: https://assets.mixkit.co/videos/2509/2509-1080.mp4 (shot 4)
