# Order update

A delivery app's per-order notification, 1920×1080 at 30 fps, 8 s, looping. One typed row in
`src/data.ts` (customer, item, shop, arrival window, current step and step names) drives the
message, the progress stops and the arrival line; long values shrink to fit.

Everything is drawn as monoline strokes in TypeScript and boiled: each drawing is sketched three
times with seeded noise, and the film cycles them every four frames. The courier's ten pedal poses
are solved from joint positions and held on twos. All the line work for one redrawing and pose
(street, courier, verge, progress line and underline) rasterizes in one `render_2d` pass, and a
`switch` picks the pass for each frame; repeating street bands are `instance_2d` copies of one tile.

- `src/data.ts`: the order row.
- `src/theme.ts`: canvas, palette, type, line weights and street levels.
- `src/beats.ts`: length, story beats and the street's scroll.
- `src/film.ts`: the composition: the line-work switch with the type set over it.
- `src/lib/`: strokes and the hand-drawn sketcher.
- `src/components/`: drawing helpers, the boil clock and the glyph write-on.
- `src/figures/`: the courier's pose geometry and its drawing.
- `src/street/`: the street's drawings, scrolled in parallax bands.
- `src/notice/`: the message, the progress line and its labels, and the arrival window.

```sh
pnpm render                # output/render.mp4
pnpm render --frame 120    # output/frame-120.png
```
