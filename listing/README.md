# Listing

A real-estate listing video, the kind an agent platform renders automatically for every new
listing. Every word on screen comes from one typed listing row in `src/data.ts`. The price,
the beds, baths and square feet, and the agent's monogram are formatted in code. The address,
price, city and stats shrink to fit when they run long, and the titles keep a shared baseline.
The film is 1920×1080, 30 fps, 240 frames (8 s), and it loops.

The film has four shots: garden, living room, kitchen and bedroom. Each one is a slow eased
push-in or drift, joined by soft right-to-left wipes. The status, address and city settle in
over the garden, and the asking price and stats join over the living room. The lower third
clears in the kitchen, and the agent card (a monogram ring, name, rule and brokerage) comes
up over the bedroom. It clears before the loop cuts back to the garden.

- `src/data.ts`: the listing row. `src/lib/format.ts`: the price, stats and monogram.
- `src/theme.ts`: canvas, colours and faces. `src/timing.ts`: length, wipe and the cue sheet.
- `src/shots.ts`: the four shots and their moves.
- `src/film.ts`: the composition for one row.
- `src/components/`: one shot's footage, the walkthrough and its wipes, the backdrop (bottom
  shade and the scrim under the card), the lower third and the agent card.
- `src/lib/`: drawing, motion and type helpers.

Each shot plays inside a `clip`, so its footage is only decoded while it is on screen.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 110    # output/frame-110.png
```

## Footage

Stock clips from Mixkit (free licence for commercial use, no attribution required). They aren't
committed. Each is trimmed to 96 frames, scaled to 1920×1080, retimed so every source frame
becomes one 30 fps frame (about 1.25× speed), and saved with no audio under `output/footage/`.

| File           | Source                                                                                         | Source frames |
| -------------- | ---------------------------------------------------------------------------------------------- | ------------- |
| `exterior.mp4` | https://mixkit.co/free-stock-video/backyard-of-a-large-villa-with-a-garden-and-a-47286/ (720p) | 10–105        |
| `living.mp4`   | https://mixkit.co/free-stock-video/minimalist-room-with-gray-sofa-3110/ (1080p)                | 60–155        |
| `kitchen.mp4`  | https://mixkit.co/free-stock-video/interior-view-of-a-spacious-modern-kitchen-43033/ (1080p)   | 36–131        |
| `bedroom.mp4`  | https://mixkit.co/free-stock-video/master-bedroom-and-window-3111/ (1080p)                     | 72–167        |

The MP4s are at `https://assets.mixkit.co/videos/<id>/<id>-<720|1080>.mp4`. To rebuild one:

```sh
ffmpeg -i 3110-1080.mp4 -an \
  -vf "select='between(n\,60\,155)',setpts=N/(30*TB),scale=1920:1080:flags=lanczos,format=yuv420p" \
  -r 30 -frames:v 96 -c:v libx264 -crf 17 output/footage/living.mp4
```

The address, agent and brokerage are invented.
