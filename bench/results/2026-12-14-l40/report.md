# Benchmark report

Sessions `2026-12-14T21-18-38.779Z-62b4aced`, `2026-12-14T21-56-25.896Z-2f3ba272`, `2026-12-14T22-08-17.993Z-a34f04bf`. `n` counts a cell's samples, cold (c) and warm (w); tools can have different counts. Every column but `cold s` is a median over the warm samples, or over the cold ones when a cell has no warm sample. fps is frames over median wall time. RSS MB is 10^6 bytes, summed over the process tree.

## Motion graphics (motion)

Three seamless twelve-second cycles of flat shapes and text: colour fields peel in, cards eject from a slot with back-eased overshoot, and punched chips arc into a tally row.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 6.78 | 6.65 | 162.4 | 51.2 | 6120 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 7.36 | 5.96 | 181.2 | 46.9 | 3704 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 23.46 | 25.39 | 42.5 | 111.9 | 2935 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 26.01 | 25.46 | 42.4 | 157.0 | 4814 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 15.59 | 15.21 | 71.0 | 117.2 | 5383 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 20.24 | 20.21 | 53.4 | 191.7 | 10053 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 5.18 | 3.67 | 294.3 | 3.6 | 246 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 5.18 | 3.67 | 294.3 | 3.6 | 246 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 40 / 69 | none printed |
| video | tuned | fframes | 8 | 23 / 67 | none printed |
| nvenc | default | remotion | tool default | 1 / 6 | harness-observed: startup_to_first_frame 1.46, frames_rendered 23.46, encode_after_last_frame 0.35, exit_after_last_progress 0.12 |
| nvenc | default | hyperframes | tool default | 11 / 23 | none printed |
| nvenc | tuned | remotion | 20 | 18 / 96 | harness-observed: startup_to_first_frame 1.48, frames_rendered 13.23, encode_after_last_frame 0.35, exit_after_last_progress 0.15 |
| nvenc | tuned | hyperframes | 14 | 11 / 34 | none printed |
| vulkan | default | lumen | tool default | 25 / 37 | tool-reported: audio_mix 0.00, bind 1.41, upload 0.03, render 1.08, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.21, encode_finish 0.04, total 2.87 |
| vulkan | = default | lumen | tool default | 25 / 37 | tool-reported: audio_mix 0.00, bind 1.41, upload 0.03, render 1.08, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.21, encode_finish 0.04, total 2.87 |

## Video (video)

Thirty seconds of decoded 24 fps H.264 sampled at 30 fps: the background alternates between a landscape clip covering the frame and a centre-cropped portrait clip, crossfading three times, while a rounded picture-in-picture panel slides in and switches between full and half speed under flat type and shapes.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 15.11 | 14.38 | 62.6 | 215.7 | 13364 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 14.89 | 14.85 | 60.6 | 173.6 | 7550 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 34.25 | 34.83 | 25.8 | 336.3 | 7397 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 22.43 | 20.93 | 43.0 | 119.3 | 4948 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 30.77 | 30.11 | 29.9 | 394.7 | 10216 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 22.15 | 20.46 | 44.0 | 121.1 | 6391 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 4.16 | 2.66 | 338.2 | 9.9 | 563 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 4.16 | 2.66 | 338.2 | 9.9 | 563 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 16 / 64 | none printed |
| video | tuned | fframes | 8 | 11 / 75 | none printed |
| nvenc | default | remotion | tool default | 1 / 9 | harness-observed: startup_to_first_frame 1.46, frames_rendered 32.72, encode_after_last_frame 0.49, exit_after_last_progress 0.16 |
| nvenc | default | hyperframes | tool default | 11 / 36 | none printed |
| nvenc | tuned | remotion | 20 | 14 / 61 | harness-observed: startup_to_first_frame 1.46, frames_rendered 27.99, encode_after_last_frame 0.50, exit_after_last_progress 0.17 |
| nvenc | tuned | hyperframes | 8 | 11 / 37 | none printed |
| vulkan | default | lumen | tool default | 15 / 30 | tool-reported: audio_mix 0.00, bind 0.88, upload 0.22, render 0.22, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.40, encode_finish 0.04, total 1.96 |
| vulkan | = default | lumen | tool default | 15 / 30 | tool-reported: audio_mix 0.00, bind 0.88, upload 0.22, render 0.22, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.40, encode_finish 0.04, total 1.96 |

## Effects (effects)

Thirty seconds of generated per-pixel effects, three ten-second cycles: a turning linear gradient and a drifting radial glow, a group of shapes and type under an animated Gaussian blur, shadowed cards that rise and sink, type masking a moving gradient, a circular wipe in and out, and multiply and screen blends.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 8.66 | 7.69 | 117.0 | 74.0 | 6354 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 8.61 | 10.44 | 86.2 | 68.4 | 3445 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 22.00 | 23.17 | 38.8 | 122.9 | 2706 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 18.37 | 17.74 | 50.7 | 93.3 | 4777 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 15.11 | 15.07 | 59.7 | 117.3 | 4146 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 17.48 | 17.25 | 52.2 | 94.9 | 5959 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 3.60 | 2.13 | 423.4 | 1.4 | 172 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 3.60 | 2.13 | 423.4 | 1.4 | 172 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 19 / 75 | none printed |
| video | tuned | fframes | 8 | 27 / 74 | none printed |
| nvenc | default | remotion | tool default | 1 / 12 | harness-observed: startup_to_first_frame 1.46, frames_rendered 21.20, encode_after_last_frame 0.38, exit_after_last_progress 0.12 |
| nvenc | default | hyperframes | tool default | 14 / 35 | none printed |
| nvenc | tuned | remotion | 14 | 21 / 55 | harness-observed: startup_to_first_frame 1.46, frames_rendered 13.08, encode_after_last_frame 0.40, exit_after_last_progress 0.13 |
| nvenc | tuned | hyperframes | 8 | 14 / 44 | none printed |
| vulkan | default | lumen | tool default | 23 / 38 | tool-reported: audio_mix 0.00, bind 0.30, upload 0.03, render 0.18, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.88, encode_finish 0.04, total 1.46 |
| vulkan | = default | lumen | tool default | 23 / 38 | tool-reported: audio_mix 0.00, bind 0.30, upload 0.03, render 0.18, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.88, encode_finish 0.04, total 1.46 |

## Type (type)

Thirty seconds of text shaping and layout: three wrapped columns of about 3,000 words scrolling upward, a 40-glyph headline animated per glyph, and a monospaced counter whose text changes every frame.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 18.35 | 18.35 | 49.1 | 229.4 | 7160 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 17.75 | 18.24 | 49.3 | 222.2 | 5690 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 21.62 | 22.56 | 39.9 | 83.8 | 2648 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 20.39 | 20.18 | 44.6 | 106.5 | 4709 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 13.79 | 13.84 | 65.0 | 76.2 | 3935 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 20.05 | 19.76 | 45.6 | 107.8 | 5978 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 4.90 | 3.50 | 257.4 | 3.5 | 178 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 4.90 | 3.50 | 257.4 | 3.5 | 178 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 10 / 39 | none printed |
| video | tuned | fframes | 14 | 16 / 64 | none printed |
| nvenc | default | remotion | tool default | 1 / 15 | harness-observed: startup_to_first_frame 1.45, frames_rendered 20.64, encode_after_last_frame 0.29, exit_after_last_progress 0.18 |
| nvenc | default | hyperframes | tool default | 13 / 33 | none printed |
| nvenc | tuned | remotion | 14 | 21 / 53 | harness-observed: startup_to_first_frame 1.46, frames_rendered 11.68, encode_after_last_frame 0.52, exit_after_last_progress 0.19 |
| nvenc | tuned | hyperframes | 8 | 13 / 42 | none printed |
| vulkan | default | lumen | tool default | 13 / 17 | tool-reported: audio_mix 0.00, bind 2.18, upload 0.17, render 0.34, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.12, encode_finish 0.05, total 2.87 |
| vulkan | = default | lumen | tool default | 13 / 17 | tool-reported: audio_mix 0.00, bind 2.18, upload 0.17, render 0.34, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.12, encode_finish 0.05, total 2.87 |

## Scale (scale)

Thirty seconds of two thousand independently animated flat shapes (rectangles, rounded rectangles, ellipses), each with its own position, rotation, scale, opacity and palette colour every frame.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 17.44 | 17.90 | 50.3 | 223.4 | 6893 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 18.91 | 18.20 | 49.4 | 224.5 | 6944 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 24.70 | 23.01 | 39.1 | 141.2 | 3595 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 31.96 | 31.01 | 29.0 | 195.8 | 5266 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 14.49 | 16.56 | 54.3 | 163.5 | 7075 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 29.20 | 29.06 | 31.0 | 204.6 | 6708 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 6.45 | 5.94 | 151.5 | 6.0 | 167 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 6.45 | 5.94 | 151.5 | 6.0 | 167 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 8 / 82 | none printed |
| video | tuned | fframes | 20 | 8 / 54 | none printed |
| nvenc | default | remotion | tool default | 1 / 8 | harness-observed: startup_to_first_frame 1.45, frames_rendered 20.99, encode_after_last_frame 0.40, exit_after_last_progress 0.18 |
| nvenc | default | hyperframes | tool default | 7 / 33 | none printed |
| nvenc | tuned | remotion | 20 | 18 / 68 | harness-observed: startup_to_first_frame 1.43, frames_rendered 14.43, encode_after_last_frame 0.51, exit_after_last_progress 0.19 |
| nvenc | tuned | hyperframes | 8 | 5 / 21 | none printed |
| vulkan | default | lumen | tool default | 6 / 16 | tool-reported: audio_mix 0.00, bind 4.81, upload 0.22, render 0.16, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.13, encode_finish 0.05, total 5.25 |
| vulkan | = default | lumen | tool default | 6 / 16 | tool-reported: audio_mix 0.00, bind 4.81, upload 0.22, render 0.16, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.13, encode_finish 0.05, total 5.25 |

## 3D (3d)

Thirty seconds of a glTF chair with sheen fabric on a lit ground plane, eight spinning primitives and extruded type, under a shadowing key, a fill and ambient light, seen by a camera that sweeps 180° around the front with a crane, then swings back and forth.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 7.42 | 8.23 | 109.4 | 84.4 | 6943 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 8.27 | 7.23 | 124.6 | 85.2 | 6307 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 133.26 | 125.95 | 7.1 | 1828.0 | 4262 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 17.57 | 16.57 | 54.3 | 83.5 | 4829 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 14.40 | 13.98 | 64.4 | 79.2 | 5444 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 17.35 | 16.22 | 55.5 | 86.8 | 6260 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 4.14 | 2.22 | 404.9 | 1.4 | 170 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 4.14 | 2.22 | 404.9 | 1.4 | 170 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 30 / 85 | none printed |
| video | tuned | fframes | 14 | 20 / 82 | none printed |
| nvenc | default | remotion | tool default | 0 / 7 | harness-observed: startup_to_first_frame 1.47, frames_rendered 123.83, encode_after_last_frame 0.50, exit_after_last_progress 0.15 |
| nvenc | default | hyperframes | tool default | 18 / 64 | none printed |
| nvenc | tuned | remotion | 20 | 26 / 98 | harness-observed: startup_to_first_frame 1.46, frames_rendered 11.91, encode_after_last_frame 0.45, exit_after_last_progress 0.15 |
| nvenc | tuned | hyperframes | 8 | 18 / 84 | none printed |
| vulkan | default | lumen | tool default | 33 / 57 | tool-reported: audio_mix 0.00, bind 0.27, upload 0.01, render 0.20, flush 0.00, gpu 0.00, readback 0.00, encode_send 1.04, encode_finish 0.04, total 1.57 |
| vulkan | = default | lumen | tool default | 33 / 57 | tool-reported: audio_mix 0.00, bind 0.27, upload 0.01, render 0.20, flush 0.00, gpu 0.00, readback 0.00, encode_send 1.04, encode_finish 0.04, total 1.57 |

## Startup (startup)

One second of a paper background and one line of type, so fixed launch, load and encoder setup cost dominates.


| lane | tier | tool | n | cold s | warm s | fps | CPU s | RSS MB | encode SSIM / PSNR | vs Lumen SSIM / PSNR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video | default | fframes | 3 (1c+2w) | 1.47 | 1.32 | 22.7 | 1.3 | 415 | — | n/a |
| video | tuned | fframes | 3 (1c+2w) | 1.31 | 1.30 | 23.1 | 1.3 | 424 | — | n/a |
| nvenc | default | remotion | 3 (1c+2w) | 2.89 | 3.09 | 9.7 | 8.8 | 2244 | — | n/a |
| nvenc | default | hyperframes | 3 (1c+2w) | 5.84 | 5.44 | 5.5 | 7.1 | 921 | — | n/a |
| nvenc | tuned | remotion | 3 (1c+2w) | 2.89 | 2.86 | 10.5 | 8.7 | 2311 | — | n/a |
| nvenc | tuned | hyperframes | 3 (1c+2w) | 6.54 | 6.17 | 4.9 | 14.8 | 4517 | — | n/a |
| vulkan | default | lumen | 4 (1c+3w) | 2.22 | 0.72 | 41.9 | 0.7 | 158 | — | n/a |
| vulkan | = default | lumen | 4 (1c+3w) | 2.22 | 0.72 | 41.9 | 0.7 | 158 | — | n/a |


Tool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:


| lane | tier | tool | workers | GPU busy % | phases |
| --- | --- | --- | --- | --- | --- |
| video | default | fframes | tool default | 6 / 37 | none printed |
| video | tuned | fframes | 14 | 8 / 64 | none printed |
| nvenc | default | remotion | tool default | 0 / 4 | harness-observed: startup_to_first_frame 1.42, frames_rendered 1.18, encode_after_last_frame 0.42, exit_after_last_progress 0.07 |
| nvenc | default | hyperframes | tool default | 1 / 10 | none printed |
| nvenc | tuned | remotion | 8 | 4 / 31 | harness-observed: startup_to_first_frame 1.48, frames_rendered 1.04, encode_after_last_frame 0.27, exit_after_last_progress 0.07 |
| nvenc | tuned | hyperframes | 8 | 3 / 44 | none printed |
| vulkan | default | lumen | tool default | 2 / 5 | tool-reported: audio_mix 0.00, bind 0.00, upload 0.00, render 0.00, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.04, encode_finish 0.03, total 0.08 |
| vulkan | = default | lumen | tool default | 2 / 5 | tool-reported: audio_mix 0.00, bind 0.00, upload 0.00, render 0.00, flush 0.00, gpu 0.00, readback 0.00, encode_send 0.04, encode_finish 0.03, total 0.08 |

## GPU and GL lines the tools logged


- fframes default video: fframes Vulkan Skia, 3D scene path: wgpu
- fframes tuned video: fframes Vulkan Skia, 3D scene path: wgpu
- lumen default vulkan: video_encoder name=h264_vulkan path=zero_copy
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/001-motion-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/002-video-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/003-effects-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/004-type-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/005-scale-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/006-3d-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/007-startup-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/008-motion-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/009-video-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/010-effects-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/011-type-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/012-scale-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/013-3d-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/014-startup-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/015-motion-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/016-video-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/017-effects-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/018-type-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/019-scale-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/020-3d-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/021-startup-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/022-motion-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/023-video-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/024-effects-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/025-type-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/026-scale-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/027-3d-lumen-default-vulkan.mp4
- lumen default vulkan: output written to /root/lumen-demos/bench/output/runs/2026-12-14T22-08-17.993Z-a34f04bf/028-startup-lumen-default-vulkan.mp4
