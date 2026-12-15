import { open, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import type { SectionSpec } from "@lumen-demos/bench-workload";
import { frameFormat } from "@lumen-demos/bench-workload/adapter";
import { capture } from "@lumen-demos/bench-workload/process";
export const ffprobeBinary = () => process.env.BENCH_FFPROBE ?? "ffprobe";
interface VideoStream {
  readonly codec_type: string;
  readonly codec_name: string;
  readonly pix_fmt: string;
  readonly width: number;
  readonly height: number;
  readonly avg_frame_rate: string;
  readonly nb_read_frames: string;
  readonly duration?: string;
  readonly profile?: string;
  readonly bit_rate?: string;
}
export interface VideoProbe {
  readonly streams: readonly VideoStream[];
  readonly format: {
    readonly duration: string;
    readonly size: string;
    readonly tags?: Record<string, string>;
  };
}
export async function verifyVideo(path: string, video: SectionSpec): Promise<VideoProbe> {
  if ((await stat(path)).size === 0) throw new Error(`Empty output: ${path}`);
  const probe = JSON.parse(
    await capture({
      binary: ffprobeBinary(),
      args: ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", path],
    }),
  ) as VideoProbe;
  const stream = probe.streams.find((item) => item.codec_type === "video");
  const [numerator = 0, denominator = 1] = stream?.avg_frame_rate.split("/").map(Number) ?? [];
  if (
    !stream ||
    stream.width !== video.width ||
    stream.height !== video.height ||
    Number(stream.nb_read_frames) !== video.frames ||
    !Number.isFinite(numerator / denominator) ||
    Math.abs(numerator / denominator - video.fps) > 0.00001 ||
    Math.abs(Number(probe.format.duration) - video.seconds) > 1 / video.fps ||
    !Number.isFinite(Number(probe.format.duration)) ||
    stream.codec_name !== "h264" ||
    stream.pix_fmt !== "yuv420p"
  ) {
    throw new Error(
      `Invalid benchmark artifact ${path}: expected H.264/yuv420p, ${video.width}x${video.height}, ${video.frames} frames, ${video.fps} fps, ${video.seconds} seconds.\n${JSON.stringify(probe)}`,
    );
  }
  return probe;
}

export interface FramesCheck {
  readonly frames: number;
  readonly width: number;
  readonly height: number;
  readonly bitDepth: number;
  /** PNG colour types found: RGB or RGBA. */
  readonly colorTypes: readonly string[];
  readonly totalBytes: number;
  readonly firstFile: string;
  readonly lastFile: string;
}

const pngColorTypes: Readonly<Record<number, string>> = {
  0: "gray",
  2: "RGB",
  4: "gray+alpha",
  6: "RGBA",
};
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Checks a frames-lane directory: one PNG per frame, every header at the section's size. */
export async function verifyFrames(directory: string, spec: SectionSpec): Promise<FramesCheck> {
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(`.${frameFormat}`))
    .sort();
  if (files.length !== spec.frames)
    throw new Error(
      `${directory} holds ${files.length} ${frameFormat} frames, expected ${spec.frames}.`,
    );
  const colorTypes = new Set<string>();
  let bitDepth = 0,
    totalBytes = 0;
  const header = Buffer.alloc(26);
  for (const file of files) {
    const handle = await open(resolve(directory, file));
    try {
      const { bytesRead } = await handle.read(header, 0, header.length, 0);
      totalBytes += (await handle.stat()).size;
      if (bytesRead < header.length || !header.subarray(0, 8).equals(pngSignature))
        throw new Error(`${file} is not a PNG.`);
      const width = header.readUInt32BE(16);
      const height = header.readUInt32BE(20);
      if (width !== spec.width || height !== spec.height)
        throw new Error(`${file} is ${width}x${height}, expected ${spec.width}x${spec.height}.`);
      bitDepth = header[24]!;
      colorTypes.add(pngColorTypes[header[25]!] ?? `type ${header[25]}`);
    } finally {
      await handle.close();
    }
  }
  return {
    frames: files.length,
    width: spec.width,
    height: spec.height,
    bitDepth,
    colorTypes: [...colorTypes],
    totalBytes,
    firstFile: files[0]!,
    lastFile: files.at(-1)!,
  };
}
