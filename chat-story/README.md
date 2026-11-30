# Chat story

A vertical lumiscia.com landing loop, 1080×1920 at 30 fps, 8 s. A chat about making a tiny
looping video: pixel-art bubbles pop out of their tail corners and the thread glides up to make
room, forever, over a flat blue ground. The reply is the clip itself, a flower turning over rolling
hills. The thread is three passes of the story stacked one period apart, so when the loop comes
round it has scrolled exactly one pass and frame 480 is frame 0.

Bubbles are sized from the engine's measurement of their words (`text_width` and `text_height`),
rounded up to whole cells. One named WGSL shader draws every bubble, the typing dots and the clip,
and the words are `text_2d` outlines, copied once per pass with `instance_2d` and drawn in one
`render_2d`.

- `src/story.ts`: the messages and the frames they arrive on.
- `src/theme.ts`: canvas, clock, font and palette.
- `src/metrics.ts`: cell grid, type size, padding, gaps and the clip's size.
- `src/motion.ts`: the pop and the thread's glide.
- `src/thread.ts`: lays one pass of the story out and scrolls it.
- `src/components/`: the bubbles shader node and the words.
- `src/shaders/`: the bubbles, the clip's art, its flat forms and the palette in WGSL.
- `src/film.ts`: the composition.

```sh
pnpm render                # output/render.mp4
pnpm render --frame 120    # output/frame-120.png
```
