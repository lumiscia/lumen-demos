# Reframe

One generated clip cut into the three formats a social app ships, side by side in one film: 9:16
reels with word-by-word captions, a 1:1 feed post with a title, and 16:9 YouTube with a lower
third. The film is 1920×1080, 30 fps, 240 frames (8 s), and it loops.

The clip starts as the full frame. The three cuts peel off it one after another and settle into
their windows, each cropped to cover its window around a focus point and graded as its platform
would be. Their overlays and labels fade in once they land, the reels captions play, and the
cuts grow back into the full frame for the loop.

- `src/source.ts`: the clip and its size.
- `src/cuts.ts`: one typed `Cut` per format: its label, window, crop focus, grade, lag and overlay.
- `src/theme.ts`: canvas, colours and faces. `src/timing.ts`: length and the cue sheet.
- `src/film.ts`: the composition: every cut of the one clip, their overlays and the source chip.
- `src/components/`: the clip reframed into a cut's window, a cut's faded overlay and label, the
  reels, feed and YouTube overlays, the reels captions, and the source chip.
- `src/lib/`: drawing, motion and the window type.

All three cuts are in the one render.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 110    # output/frame-110.png
```

## Footage

`media/veo-rain-street.mp4` is AI-generated with Google Veo by the Lumiscia team (1280×720,
24 fps, 10 s), re-encoded small and without sound for the repository.
