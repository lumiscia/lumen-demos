# The benchmark on an NVIDIA GPU, with every tool prepared at build time. Build from the repository root:
#   docker build -f bench/docker/Dockerfile --build-arg BENCH_SOURCE_REVISION=$(git rev-parse HEAD) -t lumen-bench .
FROM ubuntu:24.04

ARG BENCH_SOURCE_REVISION=""
# FFMPEG_FORCE_BUILD: fframes builds its FFmpeg against Ubuntu 24.04's x264, not the prebuilt archive's ABI 163.
ENV DEBIAN_FRONTEND=noninteractive \
    HOME=/root \
    NVIDIA_DRIVER_CAPABILITIES=all \
    NVIDIA_VISIBLE_DEVICES=all \
    BENCH_SOURCE_REVISION=${BENCH_SOURCE_REVISION} \
    FFMPEG_FORCE_BUILD=1 \
    PATH=/root/.cargo/bin:/opt/node/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl git xz-utils python3 util-linux procps pciutils \
      build-essential pkg-config clang libclang-dev nasm cmake \
      libfreetype-dev libfontconfig-dev libx264-dev ffmpeg \
      libvulkan1 vulkan-tools libegl1 libgl1 libgles2 libglvnd0 \
      libnss3 libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 libdrm2 libxkbcommon0 \
      libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 \
      libasound2t64 libxshmfence1 libx11-xcb1 libxcb1 libxext6 libdbus-1-3 libexpat1 \
      fontconfig fonts-liberation \
    && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL https://nodejs.org/dist/v22.21.1/node-v22.21.1-linux-x64.tar.xz | tar -xJ -C /opt \
    && mv /opt/node-v22.21.1-linux-x64 /opt/node \
    && npm install -g pnpm@10.33.0

RUN curl -fsSL https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain 1.99.1

WORKDIR /root/lumen-demos
COPY . .
RUN pnpm install --frozen-lockfile --filter lumen-demos --filter "@lumen-demos/bench..."
# Builds every tool's project and fframes' renderer now, so the run only re-checks them.
RUN pnpm bench prepare

ENTRYPOINT ["bash", "bench/docker/run.sh"]
