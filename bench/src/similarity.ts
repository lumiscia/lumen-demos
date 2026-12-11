import { run } from "@lumen-demos/bench-workload/process";

export const ffmpegBinary = () => process.env.BENCH_FFMPEG ?? "ffmpeg";

/** Something FFmpeg can read frames from. */
export type Footage =
  | { readonly kind: "image"; readonly path: string }
  | { readonly kind: "video"; readonly path: string }
  /** A directory of zero-padded PNGs, read in name order. */
  | { readonly kind: "frames"; readonly directory: string };

export interface Similarity {
  /** Mean SSIM over the compared frames, averaged over R, G and B; 1 is identical. */
  readonly ssim: number;
  /** Mean PSNR in dB over R, G and B; `inf` when every compared frame is identical. */
  readonly psnr: number | "inf";
  readonly comparedFrames: number;
}

const input = (footage: Footage, fps: number): string[] =>
  footage.kind === "frames"
    ? ["-framerate", String(fps), "-pattern_type", "glob", "-i", `${footage.directory}/*.png`]
    : ["-i", footage.path];

/**
 * Compares two renders frame by frame in RGB, keeping every `every`th frame of each. FFmpeg here
 * has no libvmaf, so this is SSIM and PSNR. Video is decoded with its own colour tags.
 */
export async function similarity(
  a: Footage,
  b: Footage,
  options: { readonly every?: number; readonly fps?: number } = {},
): Promise<Similarity> {
  const every = options.every ?? 1;
  const fps = options.fps ?? 30;
  const pick = (index: number) =>
    // Both inputs get the same time base and integer timestamps, so frames pair by index.
    `[${index}:v]select='not(mod(n\\,${every}))',settb=1/${fps},setpts=N*${every},format=gbrp`;
  const { stderr } = await run({
    binary: ffmpegBinary(),
    args: [
      "-hide_banner",
      "-nostats",
      "-v",
      "info",
      ...input(a, fps),
      ...input(b, fps),
      "-filter_complex",
      `${pick(0)},split[a1][a2];${pick(1)},split[b1][b2];[a1][b1]ssim[s];[a2][b2]psnr[p]`,
      "-map",
      "[s]",
      "-f",
      "null",
      "-",
      "-map",
      "[p]",
      "-f",
      "null",
      "-",
    ],
  });
  const ssim = Number(stderr.match(/SSIM [^\n]*All:([\d.]+)/)?.[1]);
  const psnrText = stderr.match(/PSNR [^\n]*average:(\S+)/)?.[1];
  const frames = Number([...stderr.matchAll(/frame=\s*(\d+)/g)].at(-1)?.[1]);
  if (!Number.isFinite(ssim) || psnrText === undefined)
    throw new Error(`Could not read SSIM/PSNR from FFmpeg:\n${stderr}`);
  return {
    ssim,
    psnr: psnrText === "inf" ? "inf" : Number(psnrText),
    comparedFrames: Number.isFinite(frames) ? frames : 0,
  };
}
