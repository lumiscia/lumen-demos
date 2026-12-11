import { spawn, spawnSync } from "node:child_process";
import {
  createWriteStream,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  writeFileSync,
} from "node:fs";
import type { Readable } from "node:stream";
import { finished } from "node:stream/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { performance } from "node:perf_hooks";

import type { Command } from "./adapter.js";

/** Runs a command and resolves with its trimmed stdout and stderr. */
export async function run(command: Command): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command.binary, [...command.args], {
      cwd: command.cwd,
      env: command.env ?? process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "",
      stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.once("error", reject);
    child.once("close", (code) =>
      code === 0
        ? resolve({ stdout: stdout.trim(), stderr: stderr.trim() })
        : reject(new Error(`${command.binary} exited ${code}\n${stderr}\n${stdout}`)),
    );
  });
}

/** Runs a command and resolves with its trimmed stdout. */
export async function capture(command: Command): Promise<string> {
  return (await run(command)).stdout;
}

/** Runs a command, streaming its output to the console and, when given, to `logPath`. */
export async function execute(command: Command, logPath?: string): Promise<void> {
  const log = logPath ? createWriteStream(logPath, { flags: "wx" }) : undefined;
  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(command.binary, [...command.args], {
        cwd: command.cwd,
        env: command.env ?? process.env,
        stdio: ["ignore", "pipe", "pipe"],
      });
      child.stdout.on("data", (chunk: Buffer) => {
        process.stdout.write(chunk);
        log?.write(chunk);
      });
      child.stderr.on("data", (chunk: Buffer) => {
        process.stderr.write(chunk);
        log?.write(chunk);
      });
      const stop = () => {
        child.kill("SIGTERM");
      };
      process.once("SIGINT", stop);
      process.once("SIGTERM", stop);
      child.once("error", reject);
      child.once("close", (code, signal) => {
        process.removeListener("SIGINT", stop);
        process.removeListener("SIGTERM", stop);
        if (code === 0) resolve();
        else
          reject(
            new Error(`${command.binary} exited ${code ?? signal}; see ${logPath ?? "console"}`),
          );
      });
    });
  } finally {
    if (log) {
      log.end();
      await finished(log);
    }
  }
}

/** What one measured process tree used. */
export interface Measurement {
  readonly wallSeconds: number;
  /** User plus system CPU time of the tool and every descendant, from the kernel's accounting. */
  readonly cpuSeconds: number;
  readonly userSeconds: number;
  readonly systemSeconds: number;
  /**
   * `cgroup`: the render ran in its own cgroup, so every descendant counts, orphans included.
   * `shell-times`: only descendants reaped through the shell count, so this can undercount.
   */
  readonly cpuSource: "cgroup" | "shell-times";
  /** Largest summed resident set of the tool's tree at any sample; shared pages count per process. */
  readonly peakRssBytes: number;
  readonly samples: number;
  /** Whole-machine GPU busy percentage over the samples, from amdgpu's counter or `nvidia-smi`. */
  readonly gpuBusy: { readonly meanPercent: number; readonly maxPercent: number } | null;
  /** Everything the process wrote, with the seconds after spawn each chunk arrived. */
  readonly output: readonly { readonly seconds: number; readonly text: string }[];
}

/** A measured command that exited abnormally, with the time it ran for. */
export class MeasuredFailure extends Error {
  constructor(
    message: string,
    readonly wallSeconds: number,
  ) {
    super(message);
  }
}

const sampleMilliseconds = 50;
const pageBytes = Number(spawnSync("getconf", ["PAGESIZE"]).stdout.toString()) || 4096;

/** The resident pages of `/proc/<pid>/stat` and the process's parent. */
function readStat(pid: number): { parent: number; residentPages: number } | undefined {
  try {
    const text = readFileSync(`/proc/${pid}/stat`, "utf8");
    // The command name can hold spaces and parentheses, so fields count from the last `)`.
    const fields = text.slice(text.lastIndexOf(")") + 2).split(" ");
    return { parent: Number(fields[1]), residentPages: Number(fields[21]) };
  } catch {
    return undefined;
  }
}

/** The process and everything alive beneath it. Descendants have later pids. */
function tree(root: number): Map<number, number> {
  const candidates = new Map<number, { parent: number; residentPages: number }>();
  for (const entry of readdirSync("/proc")) {
    const pid = Number(entry);
    if (!Number.isInteger(pid) || pid < root) continue;
    const stat = readStat(pid);
    if (stat) candidates.set(pid, stat);
  }
  const members = new Map<number, number>();
  for (let grown = true; grown;) {
    grown = false;
    for (const [pid, stat] of candidates)
      if (!members.has(pid) && (pid === root || members.has(stat.parent))) {
        members.set(pid, stat.residentPages);
        grown = true;
      }
  }
  return members;
}

/** The first amdgpu-style busy counter the kernel exposes, if any. */
function gpuBusyFile(): string | undefined {
  try {
    for (const card of readdirSync("/sys/class/drm")) {
      const path = `/sys/class/drm/${card}/device/gpu_busy_percent`;
      if (!Number.isNaN(Number(readFileSync(path, "utf8")))) return path;
    }
  } catch {
    // No DRM counter on this machine.
  }
  return undefined;
}

/**
 * Whole-machine GPU busy percent while a render runs: amdgpu's counter, read at each sample, or
 * else the first NVIDIA GPU's utilization, which `nvidia-smi` polls every 100 ms on its own.
 */
function gpuBusyMeter() {
  let sum = 0,
    max = 0,
    count = 0;
  const add = (busy: number) => {
    if (!Number.isFinite(busy)) return;
    sum += busy;
    max = Math.max(max, busy);
    count++;
  };
  const file = gpuBusyFile();
  const nvidia = file
    ? undefined
    : spawn(
        "nvidia-smi",
        ["--id=0", "--query-gpu=utilization.gpu", "--format=csv,noheader,nounits", "-lms", "100"],
        { stdio: ["ignore", "pipe", "ignore"] },
      );
  let partial = "";
  nvidia?.on("error", () => undefined);
  nvidia?.stdout!.on("data", (chunk: Buffer) => {
    const lines = (partial + chunk.toString()).split("\n");
    partial = lines.pop()!;
    for (const line of lines) if (line.trim()) add(Number(line));
  });
  return {
    sample: () => {
      if (file) add(Number(readFileSync(file, "utf8")));
    },
    stop: (): Measurement["gpuBusy"] => {
      nvidia?.kill();
      return count ? { meanPercent: sum / count, maxPercent: max } : null;
    },
  };
}

let cgroupSerial = 0;

/** A fresh cgroup under this process's own, when cgroup v2 lets us create one. */
function makeCgroup(): string | undefined {
  try {
    const own = readFileSync("/proc/self/cgroup", "utf8").match(/^0::(\S+)$/m)?.[1];
    if (!own) return undefined;
    const path = `/sys/fs/cgroup${own === "/" ? "" : own}/bench-${process.pid}-${cgroupSerial++}`;
    mkdirSync(path);
    // Moving a process in needs write access up to the common ancestor, so try it once first.
    const moved = spawnSync("/bin/sh", ["-c", 'echo $$ > "$1/cgroup.procs"', "sh", path]);
    if (moved.status === 0) return path;
    rmdirSync(path);
    return undefined;
  } catch {
    return undefined;
  }
}

/** The cgroup's CPU usage, then any leftover processes killed and the cgroup removed. */
async function closeCgroup(path: string): Promise<{ user: number; system: number }> {
  const stat = readFileSync(`${path}/cpu.stat`, "utf8");
  const field = (name: string) =>
    Number(stat.match(new RegExp(`^${name} (\\d+)$`, "m"))?.[1]) / 1e6;
  const usage = { user: field("user_usec"), system: field("system_usec") };
  try {
    writeFileSync(`${path}/cgroup.kill`, "1");
  } catch {
    // Kernels before 5.14 have no cgroup.kill; leftover processes keep the cgroup alive.
  }
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      rmdirSync(path);
      break;
    } catch {
      await sleep(50);
    }
  }
  return usage;
}

/** The shell's `times` line for its reaped children, `0m1.234s 0m0.056s`, as seconds. */
function childTimes(times: string): { user: number; system: number } | undefined {
  const line = times
    .trim()
    .split("\n")[1]
    ?.match(/^(\d+)m([\d.]+)s (\d+)m([\d.]+)s$/);
  return line
    ? {
        user: Number(line[1]) * 60 + Number(line[2]),
        system: Number(line[3]) * 60 + Number(line[4]),
      }
    : undefined;
}

/**
 * Runs a command as a fresh process and measures it: wall time from just before spawn to exit,
 * the CPU time of its whole process tree, and, sampled from /proc every 50 ms, the tree's peak
 * resident memory. The command runs under `/bin/sh`, which first moves itself into a fresh cgroup
 * when one can be made, so the cgroup's `cpu.stat` counts every descendant. Without one, the
 * shell's `times` counts only the descendants it reaped. The shell is left out of the memory sum.
 * Output goes to `logPath` only.
 */
export async function measure(command: Command, logPath: string): Promise<Measurement> {
  const log = createWriteStream(logPath, { flags: "wx" });
  const gpuBusy = gpuBusyMeter();
  const output: { seconds: number; text: string }[] = [];
  const cgroup = makeCgroup();
  let cgroupClosed = false;
  const start = performance.now();
  try {
    const child = spawn(
      "/bin/sh",
      [
        "-c",
        'if [ -n "$1" ]; then echo $$ > "$1/cgroup.procs"; fi; shift; "$@"; status=$?; times >&3; exit $status',
        "sh",
        cgroup ?? "",
        command.binary,
        ...command.args,
      ],
      {
        cwd: command.cwd,
        env: command.env ?? process.env,
        stdio: ["ignore", "pipe", "pipe", "pipe"],
      },
    );
    const [, stdout, stderr, timesPipe] = child.stdio as unknown as [
      null,
      Readable,
      Readable,
      Readable,
    ];
    const record = (chunk: Buffer) => {
      output.push({ seconds: (performance.now() - start) / 1000, text: chunk.toString() });
      log.write(chunk);
    };
    stdout.on("data", record);
    stderr.on("data", record);
    let times = "";
    timesPipe.on("data", (chunk: Buffer) => {
      times += chunk.toString();
    });
    let alive: number[] = [];
    const stop = () => {
      for (const pid of alive) process.kill(pid, "SIGTERM");
      child.kill("SIGTERM");
    };
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);

    let peakPages = 0,
      samples = 0;
    const sample = () => {
      if (child.pid === undefined) return;
      const members = tree(child.pid);
      members.delete(child.pid);
      alive = [...members.keys()];
      peakPages = Math.max(
        peakPages,
        [...members.values()].reduce((a, b) => a + b, 0),
      );
      samples++;
      gpuBusy.sample();
    };

    let running = true;
    const sampler = (async () => {
      while (running) {
        sample();
        await sleep(sampleMilliseconds);
      }
    })();
    const exit = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(
      (resolve, reject) => {
        child.once("error", reject);
        child.once("exit", (code, signal) => resolve({ code, signal }));
      },
    ).finally(() => {
      running = false;
    });
    const wallSeconds = (performance.now() - start) / 1000;
    await sampler;
    process.removeListener("SIGINT", stop);
    process.removeListener("SIGTERM", stop);
    // Orphaned descendants can hold the pipes open; the log needs only what arrived by now.
    await Promise.race([
      Promise.all([finished(stdout), finished(stderr), finished(timesPipe)]),
      sleep(2000),
    ]).catch(() => undefined);
    stdout.destroy();
    stderr.destroy();
    timesPipe.destroy();
    if (exit.code !== 0) {
      const tail = output
        .map((chunk) => chunk.text)
        .join("")
        .split(/[\r\n]+/)
        .slice(-30)
        .join("\n");
      throw new MeasuredFailure(
        `${command.binary} exited ${exit.code ?? exit.signal}; see ${logPath}\n${tail}`,
        wallSeconds,
      );
    }
    cgroupClosed = true;
    const cpu = cgroup ? await closeCgroup(cgroup) : childTimes(times);
    if (!cpu) throw new Error(`The shell reported no CPU times: ${JSON.stringify(times)}`);
    return {
      wallSeconds,
      cpuSeconds: cpu.user + cpu.system,
      userSeconds: cpu.user,
      systemSeconds: cpu.system,
      cpuSource: cgroup ? "cgroup" : "shell-times",
      peakRssBytes: peakPages * pageBytes,
      samples,
      gpuBusy: gpuBusy.stop(),
      output,
    };
  } finally {
    gpuBusy.stop();
    if (cgroup && !cgroupClosed) await closeCgroup(cgroup).catch(() => undefined);
    log.end();
    await finished(log);
  }
}
