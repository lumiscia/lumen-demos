# 14 Dec 2026, one NVIDIA L40

Lumen 0.8.2, Remotion 4.0.550, HyperFrames 0.10.44 and fframes 1.4.4, each on its fastest H.264 encoder on this machine. `results.json` keeps all 154 runs, one per line, and `report.md` has every table. Both were merged with `pnpm bench merge` from three sessions run one after another on the same machine.

## Machine

- One NVIDIA L40 (48 GB) on driver 570.195.03, in a KVM virtual machine. The CPU is an AMD EPYC 7763 with 28 vCPUs, and the VM has 61 GB of RAM. Ubuntu 24.04.5, kernel 6.8.
- The bench ran in a container limited to 20 cores and 40 GiB. `results.json` reports the host's 28 logical cores; worker counts were swept up to 20.
- The image is [`../../docker/Dockerfile`](../../docker/Dockerfile): Node 22.21.1, pnpm 10.33.0, Rust 1.99.1.

## Renderers and encoders

| Tool        | Version                            | Encoder                                            | Browser / FFmpeg                                       |
| ----------- | ---------------------------------- | -------------------------------------------------- | ------------------------------------------------------ |
| Lumen       | 0.8.2 from npm                     | `h264_vulkan` (Vulkan Video), 8 Mbps               | its own linked FFmpeg                                  |
| Remotion    | 4.0.550, `@remotion/three` 4.0.550 | `h264_nvenc`, 8 Mbps, Remotion's preset            | Chromium 158.0.8127.2, bundled FFmpeg n7.1             |
| HyperFrames | 0.10.44                            | `h264_nvenc`, 8 Mbps, `--quality high` (preset p4) | Chrome for Testing 158.0.8127.107, system FFmpeg 6.1.1 |
| fframes     | 1.4.4, Skia Vulkan renderer        | libx264, CRF 18, preset medium                     | FFmpeg built from source by `ffmpeg-sys-fframes` 9.0.0 |

- Lumen's `h264_nvenc` needs driver 610 or newer, so it used Vulkan Video here.
- fframes has no Vulkan Video encoder. Its NVENC build, tested on this L40 and driver on 11 Dec, was slower than x264 and crashed (exit 139), so it ran x264. At CRF 18 it wrote 1.6–23 Mbps; on `type` and `scale` (20.6 and 23.0 Mbps) part of its time is the encoder.
- Remotion's tuned tier used `--gl=angle-egl`, the only backend that reaches the L40 from Chrome 158. Its default tier has no `--gl`, so its default `3d` ran in software (126 s).

## How it ran

```sh
pnpm bench tune --lane nvenc --workers 8,14,20 --tool remotion --tool hyperframes
pnpm bench tune --lane video --workers 8,14,20 --tool fframes
pnpm bench run --tier default --tier tuned --lane nvenc --runs 3 --tool remotion --tool hyperframes  # 21:18–21:56 UTC
pnpm bench run --tier default --tier tuned --lane video --runs 3 --tool fframes                      # 21:56–22:08
pnpm bench run --tier default --lane vulkan --runs 4 --tool lumen                                    # 22:08–22:12
```

- Lumen ran 4 times per section (1 cold, 3 warm). The others ran 3 times per section and tier (1 cold, 2 warm), so their warm medians are the mean of two runs.
- Every output was verified with FFprobe: H.264, yuv420p, 1920×1080, the exact frame count.
- The quality pass (SSIM and PSNR) did not run on this set.

## Warm medians, faster tier (seconds)

| Section | Frames | Lumen | Remotion | HyperFrames | fframes |
| ------- | -----: | ----: | -------: | ----------: | ------: |
| motion  |  1,080 |  3.67 |    15.21 |       20.21 |    5.96 |
| video   |    900 |  2.66 |    30.11 |       20.46 |   14.38 |
| effects |    900 |  2.13 |    15.07 |       17.25 |    7.69 |
| type    |    900 |  3.50 |    13.84 |       19.76 |   18.24 |
| scale   |    900 |  5.94 |    16.56 |       29.06 |   17.90 |
| 3d      |    900 |  2.22 |    13.98 |       16.22 |    7.23 |
| startup |     30 |  0.72 |     2.86 |        5.44 |    1.30 |

The five 2D sections together (4,680 frames): Lumen 17.90 s (261 fps), fframes 64.18 s (72 fps), Remotion 90.79 s (51 fps), HyperFrames 106.73 s (43 fps).

## Keep in mind

- **Cold starts.** With empty `TMPDIR` and `XDG_CACHE_HOME`, Lumen takes about 1.5–2.6 s longer per render: it compiles its GPU pipelines into the driver's shader cache, which lives under `XDG_CACHE_HOME`. The cold 2D total is 24.29 s, against Remotion's 89.76 s, HyperFrames' 109.12 s and fframes' 65.47 s. On `startup`, fframes is faster cold (1.31 s against Lumen's 2.22 s).
- **Faster tier.** Each tool's faster tier per section is quoted. Tuned was slower than default for fframes on `effects` (10.44 s against 7.69 s); the faster one is used.
- **Resources.** Outside `startup`, Lumen used 1.4–9.9 CPU seconds and 170–560 MB peak RSS per section; the others 47–395 CPU seconds and 3.7–13.4 GB. Mean GPU busy (the whole machine's) was 2–33% for Lumen.
- **One machine.** These numbers are for this VM, container and driver.
