#!/bin/bash
# The plan behind bench/results/2026-12-14-l40: each tool on its fastest H.264 encoder on an NVIDIA
# GPU (Lumen Vulkan Video, Remotion and HyperFrames NVENC, fframes libx264), as separate sessions
# merged into bench/results/<date>-<gpu>. Stages: prepare, tune, run (default: all three).
# BENCH_WORKERS=8,14,20 replaces tune's default sweep of 1, 2, 4, 8 and 16 workers.
set -euo pipefail
cd "$(dirname "$0")/../.."

# NVIDIA's container runtime mounts the driver libraries but not always their Vulkan and EGL
# manifests. Don't set VK_DRIVER_FILES instead: it hides the SwiftShader ICD Chrome falls back to.
if ! ls /etc/vulkan/icd.d/nvidia* /usr/share/vulkan/icd.d/nvidia* > /dev/null 2>&1; then
  mkdir -p /etc/vulkan/icd.d
  echo '{"file_format_version":"1.0.1","ICD":{"library_path":"libEGL_nvidia.so.0","api_version":"1.3.0"}}' \
    > /etc/vulkan/icd.d/nvidia_egl_icd.json
fi
if [ ! -e /usr/share/glvnd/egl_vendor.d/10_nvidia.json ]; then
  mkdir -p /usr/share/glvnd/egl_vendor.d
  echo '{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}' \
    > /usr/share/glvnd/egl_vendor.d/10_nvidia.json
fi
export HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_NO_UPDATE_CHECK=1 HYPERFRAMES_SKIP_SKILLS=1 DO_NOT_TRACK=1

workers=(${BENCH_WORKERS:+--workers "$BENCH_WORKERS"})
sessions=()
# Runs one session and remembers it for the merge; session names sort by start time.
session() {
  pnpm bench run "$@"
  sessions+=(--session "$(ls -1 bench/output/runs | sort | tail -1)")
}

stages=("$@")
[ ${#stages[@]} -gt 0 ] || stages=(prepare tune run)
for name in "${stages[@]}"; do
  echo "=== $name $(date -u +%H:%M:%S)"
  case "$name" in
    prepare)
      # Re-checks the build-time projects against the driver libraries this machine mounts.
      nvidia-smi --query-gpu=name,driver_version --format=csv,noheader
      pnpm bench prepare
      ;;
    tune)
      pnpm bench tune --lane nvenc --tool remotion --tool hyperframes "${workers[@]}"
      pnpm bench tune --lane video --tool fframes "${workers[@]}"
      ;;
    run)
      session --tier default --tier tuned --lane nvenc --runs 3 --tool remotion --tool hyperframes
      session --tier default --tier tuned --lane video --runs 3 --tool fframes
      session --tier default --lane vulkan --runs 4 --tool lumen
      gpu=$(nvidia-smi --query-gpu=name --format=csv,noheader | head -1 | sed -E 's/^NVIDIA //I; s/[^A-Za-z0-9]+/-/g' | tr A-Z a-z)
      pnpm bench merge "${sessions[@]}" --out "bench/results/$(date -u +%F)-$gpu"
      ;;
    *)
      echo "Unknown stage $name; use prepare, tune or run." >&2
      exit 1
      ;;
  esac
done
echo "=== done $(date -u +%H:%M:%S)"
