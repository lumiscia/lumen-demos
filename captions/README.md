# Captions

An 8 s, 1080×1920 loop that looks like the output of an AI auto-captioning app: a talking-head clip with word-by-word captions in Bricolage Grotesque, a pill on the word being said, chunk pop-ins, punch-in zooms on "every single day", "300" and "changed everything", and a progress bar along the top. The render carries the clip's own voice.

- `src/transcript.ts`: the words, their Whisper start times in seconds of the source clip (converted to film frames), how they group into chunks, and which chunks punch in. Swapping the footage means editing this file and `CLIP` in `src/theme.ts`.
- `src/footage.ts`: the clip scaled to cover the frame, and the punch-in zoom.
- `src/captions.ts`: the caption chunks and the progress bar.
- `src/film.ts`: the composition and its audio.

`pnpm render output/render.mp4` renders the film; `pnpm render output/frame-N.png --frame N` renders one frame.

## Footage

`media/veo-trail.mp4` (720×1280, 24 fps, 10 s, with speech) is AI-generated with Google Veo by the Lumiscia team, and re-encoded small for the repository. The film starts it 24 source frames (1 s) in.
