import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import { finished } from "node:stream/promises";
import { root } from "./paths.js";

export interface Command {
  readonly binary: string;
  readonly args: readonly string[];
  readonly cwd?: string;
  readonly env?: NodeJS.ProcessEnv;
}
export async function capture(command: Command): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command.binary, [...command.args], {
      cwd: command.cwd ?? root,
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
        ? resolve(stdout.trim())
        : reject(new Error(`${command.binary} exited ${code}\n${stderr}\n${stdout}`)),
    );
  });
}
export async function execute(command: Command, logPath?: string): Promise<void> {
  const log = logPath ? createWriteStream(logPath, { flags: "wx" }) : undefined;
  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(command.binary, [...command.args], {
        cwd: command.cwd ?? root,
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
