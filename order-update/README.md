# Order update

A delivery app's per-order notification, 1920×1080 at 30 fps, 8 s, looping. One typed row in
`src/data.ts` (customer, item, shop, arrival window, current step and step names) drives the
message, the progress stops and the arrival line; long values shrink to fit.

Everything is drawn as monoline strokes in TypeScript and boiled: each drawing is sketched three
times with seeded noise and `n.switch` cycles them every four frames. The courier's ten pedal poses
are solved from joint positions and held on twos.

- `data.ts`: the order row.
- `theme.ts`: size, palette, type, street levels and beats.
- `boil.ts`: strokes, the hand-drawn sketcher and the boil switch.
- `pose.ts`: the courier's pose geometry around the crank.
- `courier.ts`: the courier's drawings, pedalling, entrance and exit.
- `street.ts`: clouds, buildings, pavement, kerbs and road, scrolled in parallax.
- `progress.ts`: the step line and its stops.
- `copy.ts`: the message and the arrival window.
- `film.ts`: the composition.

`pnpm render output/frame-<n>.png --frame <n>` renders one frame; `pnpm render output/render.mp4` renders the film.
