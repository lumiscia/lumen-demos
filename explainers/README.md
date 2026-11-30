# Explainer reel

Five short films from before the launch, cut back to back into one reel at 1920×1080 and 30 fps,
3,000 frames (100 s), silent. Each film is its own composition, played in the reel as a clip that
counts its frames from its own start. They share a palette of ink, paper, orange, blue and lime,
and the fonts Geist, Geist Mono and Instrument Serif.

1. **Round we go** (12 s): kinetic type. One full stop splashes into a baseline, rides the wave
   it makes, gathers "Follow the feeling" and goes round.
2. **Inside the graph** (60 s): one square through Lumen, from graph nodes to compiled passes, the
   GPU's render target, readback and an FFmpeg encode, then played back full frame.
3. **Same image, less texture** (10 s): each layer's texture shrinks to the union of its motion,
   measured from the same signals the engine renders, except the one whose bounds are unknown.
4. **Compile once** (10 s): plans whose shaders match share one compiled program, and the bind
   group and uniforms are rebuilt only when they change.
5. **Make room** (8 s): a square ejects a ring, unfolds into a cross that floods the frame, opens
   into an aperture and rebuilds itself.

- `src/main.ts`: renders the reel.
- `src/reel.ts`: the films in order, each a clip of its template.
- `src/theme.ts`: canvas, colours and fonts.
- `src/lib/`: the drawing helpers every film paints with, which batch neighbouring shapes into
  one `render_2d` pass, and shared timing and number helpers.
- `src/<film>/film.ts`: each film's composition, in paint order, with its `timing.ts`, `scenes/`,
  `components/` and `lib/`.

```sh
pnpm check
pnpm render --frame 600   # output/frame-600.png
pnpm render               # output/render.mp4
```
