# Captions

An 8 s, 1080×1920, 30 fps loop that looks like the output of an AI auto-captioning app: a talking-head clip with word-by-word captions in Bricolage Grotesque, a pill on the word being said, chunk pop-ins, punch-in zooms on "every single day", "300" and "everything", and a progress bar along the top. The render carries the clip's own voice.

Each punch-in snaps toward her face, creeps a little closer while its chunk is on screen, and eases back out as the next chunk arrives. Each caption chunk plays inside a `clip`, so it is only drawn while it is said.

- `src/transcript.ts`: the words and their Whisper start times in seconds of the source clip, how they group into chunks, which chunks punch in, and the same transcript in film frames. Swapping the footage means editing this file and `CLIP` in `src/clip.ts`.
- `src/clip.ts`: the source clip, where her face is, and how its seconds map to film frames.
- `src/theme.ts`: canvas, colours and the caption face. `src/timing.ts`: length and when the last caption leaves.
- `src/film.ts`: the composition and its audio.
- `src/components/`: the footage and its punch-ins, the captions, and the progress bar.
- `src/lib/raster.ts`: the raster type and stacking.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 120    # output/frame-120.png
```

## Footage

`media/veo-trail.mp4` (720×1280, 24 fps, 10 s, with speech) is AI-generated with Google Veo by the Lumiscia team, and re-encoded small for the repository. The film starts it 24 source frames (1 s) in.
