# Product ad

One UGC ad template rendered three times from data, the way an AI ad generator turns one
creator clip into many variants. Each 9:16 ad has the same footage. Its hook, accent colour,
offer and price come from one entry of the typed `variants` array. The film is 1920×1080,
30 fps, 240 frames (8 s), and it loops.

Each ad runs through the same cues (`CUE` in `src/theme.ts`, offset by the variant's `lag`):
the hook in a TikTok text box, then the product card with its offer sticker, then the
rating. The shop button turns from grey to the accent colour and gets tapped. Everything
clears, and the clip dissolves into its opening frames so the loop has no cut.

- `src/theme.ts`: canvas, colours, fonts, the clip (path, size, lead-in, product-shot
  region) and the cue sheet.
- `src/variants.ts`: the product and the three variants.
- `src/ad.ts`: the template, made of the footage, the hook, the card and the button.
- `src/card.ts`: the product card and the shop button.
- `src/motion.ts`: the shared in/out helpers.
- `src/film.ts`: the three ads side by side with their labels.

```sh
pnpm check
pnpm render --frame 190   # output/frame-190.png
pnpm render               # output/render.mp4
```

## Footage

`output/footage/veo-serum.mp4` is 720×1280 at 24 fps and 10 s long, generated with Google
Veo and supplied by the user. Its audio track is ignored. The brand, Fern & Dew, and the
product are fictional, and the bottle in the clip has no label. To swap the clip, edit `CLIP`
in `src/theme.ts`: `thumb` and `thumbFrame` pick the product shot on the card.
`output/footage/serum-model.mp4` is not used.
