# Product ad

One UGC ad template rendered three times from data, the way an AI ad generator turns one
creator clip into many variants. Each 9:16 ad has the same footage. Its hook, accent colour,
offer and price come from one entry of the typed `variants` array. The film is 1920×1080,
30 fps, 240 frames (8 s), and it loops.

The ad is a Lumen template (`defineComposition`) at 504×896 whose props are the variant data.
The film places three clips of it side by side; each clip loops the template and starts
`lag` frames behind the first. Inside the template everything runs on one cue sheet (`CUE` in
`src/timing.ts`): the hook in a TikTok text box, then the product card with its offer sticker,
then the rating. The shop button turns from grey to the accent colour and gets tapped.
Everything clears, and the clip dissolves into its opening frames so the loop has no cut.

- `src/variants.ts`: the `Variant` type and the three variants.
- `src/product.ts`: what every ad shares: the product and the clip (path, lead-in, product-shot
  region).
- `src/theme.ts`: canvas, ad size, colours and fonts. `src/timing.ts`: length and cue sheet.
- `src/template/`: the template (`ad.ts`), its props, and one part each: `footage`, `hook`,
  `card` and `shop-button`.
- `src/components/`: drawing helpers and the shared in/out motion.
- `src/film.ts`: the three ads with their shadows and labels.

```sh
pnpm check
pnpm render                # output/render.mp4
pnpm render --frame 190    # output/frame-190.png
```

## Footage

`media/veo-serum.mp4` is 720×1280 at 24 fps and 10 s long, generated with Google Veo by the
Lumiscia team and re-encoded small, without sound, for the repository. The brand, Fern & Dew,
and the product are fictional, and the bottle in the clip has no label. To swap the clip, edit
`CLIP` in `src/product.ts`: `thumb` and `thumbFrame` pick the product shot on the card.
