import { stat } from "node:fs/promises";
import { video } from "../../../benchmarks/workload/index.js";
import { nativeEnvironment } from "@lumen-demos/tooling/native";
import { capture } from "./process.js";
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
}
interface Probe {
  readonly streams: readonly VideoStream[];
  readonly format: {
    readonly duration: string;
    readonly size: string;
    readonly tags?: Record<string, string>;
  };
}
export async function verifyVideo(path: string): Promise<Probe> {
  if ((await stat(path)).size === 0) throw new Error(`Empty output: ${path}`);
  const probe = JSON.parse(
    await capture({
      binary: ffprobeBinary(),
      args: ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", path],
      env: nativeEnvironment(),
    }),
  ) as Probe;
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
      `Invalid benchmark artifact ${path}: expected H.264/yuv420p, 1920x1080, 1800 frames, 30 fps, 60 seconds.\n${JSON.stringify(probe)}`,
    );
  }
  return probe;
}
